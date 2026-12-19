import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { broadcastEvent } from "@/lib/events";

function extractQrToken(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed.token === "string") {
        return parsed.token.trim().toUpperCase();
      }
    } catch {
      // Fall through to raw string
    }
  }
  return trimmed.toUpperCase();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["DELIVERY"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const targetStatus =
      typeof body.status === "string" ? body.status.trim().toUpperCase() : "";
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? body.notes.trim()
        : undefined;
    const qrTokenInput =
      typeof body.qrToken === "string" && body.qrToken.trim()
        ? extractQrToken(body.qrToken)
        : undefined;
    const verificationMethodInput =
      body.verificationMethod === "QR_SCAN" ||
      body.verificationMethod === "MANUAL_CODE"
        ? body.verificationMethod
        : undefined;

    if (!["ASSIGNED", "PICKED_UP", "DELIVERED"].includes(targetStatus)) {
      return NextResponse.json(
        {
          error:
            "Invalid delivery status. Expected ASSIGNED, PICKED_UP, or DELIVERED.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.delivery.findUnique({
      where: { id },
      include: { foodListing: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Delivery run not found." },
        { status: 404 }
      );
    }

    const now = new Date();

    // Accept an unassigned run into ASSIGNED
    if (targetStatus === "ASSIGNED") {
      if (existing.status !== "ASSIGNED") {
        return NextResponse.json(
          { error: "This delivery is already in transit or completed." },
          { status: 409 }
        );
      }
      const delivery = await prisma.delivery.update({
        where: { id },
        data: {
          riderId: auth.user.id,
          notes: notes ?? existing.notes,
        },
        include: {
          rider: {
            select: {
              id: true,
              name: true,
              phone: true,
              organizationName: true,
              vehicleInfo: true,
            },
          },
          foodListing: true,
        },
      });
      broadcastEvent("delivery:updated", {
        deliveryId: id,
        listingId: existing.foodListingId,
      });
      return NextResponse.json({ delivery });
    }

    if (targetStatus === "PICKED_UP" && existing.status !== "ASSIGNED") {
      return NextResponse.json(
        {
          error:
            "Only an Assigned delivery can be marked as Picked Up at Supplier.",
        },
        { status: 409 }
      );
    }

    if (targetStatus === "DELIVERED" && existing.status !== "PICKED_UP") {
      return NextResponse.json(
        {
          error:
            "Delivery must be Picked Up at Supplier before marking Delivered to NGO.",
        },
        { status: 409 }
      );
    }

    // If QR token was supplied during pickup verification, validate it strictly
    let qrVerifiedNow = existing.qrVerified;
    let verificationMethod = existing.verificationMethod;
    if (targetStatus === "PICKED_UP" && qrTokenInput) {
      if (qrTokenInput !== existing.foodListing.pickupQrToken.toUpperCase()) {
        return NextResponse.json(
          {
            error: `QR code mismatch. Expected supplier pickup code ${existing.foodListing.pickupQrToken}.`,
          },
          { status: 400 }
        );
      }
      qrVerifiedNow = true;
      verificationMethod = verificationMethodInput ?? "MANUAL_CODE";
    } else if (targetStatus === "PICKED_UP" && !qrTokenInput) {
      verificationMethod = existing.verificationMethod ?? "STATUS_BUTTON";
    }

    const updated = await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.update({
        where: { id },
        data: {
          status: targetStatus,
          riderId: existing.riderId ?? auth.user.id,
          qrVerified: qrVerifiedNow,
          verificationMethod,
          pickedUpAt:
            targetStatus === "PICKED_UP" ? now : existing.pickedUpAt,
          deliveredAt:
            targetStatus === "DELIVERED" ? now : existing.deliveredAt,
          notes: notes ?? existing.notes,
        },
        include: {
          rider: {
            select: {
              id: true,
              name: true,
              phone: true,
              organizationName: true,
              vehicleInfo: true,
            },
          },
          foodListing: true,
        },
      });

      const listingStatus =
        targetStatus === "PICKED_UP" ? "IN_TRANSIT" : "DELIVERED";

      await tx.foodListing.update({
        where: { id: existing.foodListingId },
        data: {
          status: listingStatus,
          qrVerifiedAt:
            qrVerifiedNow && !existing.foodListing.qrVerifiedAt
              ? now
              : existing.foodListing.qrVerifiedAt,
        },
      });

      return delivery;
    });

    broadcastEvent("delivery:updated", {
      deliveryId: id,
      listingId: existing.foodListingId,
    });

    return NextResponse.json({ delivery: updated });
  } catch (err) {
    console.error("POST /api/deliveries/[id]/status error:", err);
    return NextResponse.json(
      { error: "Failed to update delivery status." },
      { status: 500 }
    );
  }
}

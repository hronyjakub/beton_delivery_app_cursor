import { cookies } from "next/headers";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export async function GET() {
  const jar = await cookies();
  const token = jar.get("session")?.value;
  if (!token) {
    return new Response("Nejste přihlášeni.", { status: 401 });
  }
  try {
    await verifySessionToken(token);
  } catch {
    return new Response("Neplatná session.", { status: 401 });
  }

  const rows = await prisma.order.findMany({
    orderBy: { plannedStart: "asc" },
    include: {
      plant: true,
      vehicle: true,
      driver: true,
      concreteType: true,
    },
    take: 5000,
  });

  const data = rows.map((o) => ({
    Stav: o.status,
    "Začátek (plán)": format(o.plannedStart, "yyyy-MM-dd HH:mm"),
    "Konec (plán)": format(o.plannedEnd, "yyyy-MM-dd HH:mm"),
    Betonárna: o.plant.name,
    Adresa: o.address,
    "Objem m3": o.volumeM3,
    Beton: o.concreteType.name,
    Vozidlo: o.vehicle.name,
    SPZ: o.vehicle.licensePlate,
    "Typ vozidla": o.vehicle.kind,
    Řidič: o.driver.name,
    "Vzdálenost km": o.distanceKm,
    "Odhad tam min": o.estDriveOutMin,
    "Odhad vykládka min": o.estUnloadMin,
    "Odhad zpět min": o.estDriveBackMin,
    "Rezerva min": o.estBufferMin,
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Objednavky");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  const body = buf instanceof Buffer ? new Uint8Array(buf) : new Uint8Array(buf as ArrayBuffer);

  const filename = `objednavky-${format(new Date(), "yyyy-MM-dd-HHmm")}.xlsx`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

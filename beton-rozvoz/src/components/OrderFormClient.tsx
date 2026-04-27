"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Plant, Vehicle, Driver, ConcreteType } from "@prisma/client";
import { createOrder } from "@/app/actions/orders";

const MapPicker = dynamic(() => import("@/components/MapPicker").then((m) => m.MapPicker), {
  ssr: false,
  loading: () => <div className="h-64 rounded-lg border border-dashed border-zinc-300 bg-zinc-50" />,
});

type VehicleRow = Vehicle & { plant: Plant | null };

export function OrderFormClient(props: {
  plants: Plant[];
  vehicles: VehicleRow[];
  drivers: Driver[];
  concreteTypes: ConcreteType[];
}) {
  const defaultPlant = props.plants[0];
  const [plantId, setPlantId] = useState(defaultPlant?.id ?? "");
  const plant = useMemo(
    () => props.plants.find((p) => p.id === plantId) ?? defaultPlant,
    [props.plants, plantId, defaultPlant],
  );

  const [lat, setLat] = useState(plant?.lat ?? 50.08);
  const [lng, setLng] = useState(plant?.lng ?? 14.44);

  const center: [number, number] = [plant?.lat ?? 50.08, plant?.lng ?? 14.44];
  const marker: [number, number] = [lat, lng];

  return (
    <form action={createOrder} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Betonárna
          <select
            name="plantId"
            required
            value={plantId}
            onChange={(e) => {
              const id = e.target.value;
              setPlantId(id);
              const p = props.plants.find((x) => x.id === id);
              if (p) {
                setLat(p.lat);
                setLng(p.lng);
              }
            }}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          >
            {props.plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Plánovaný začátek
          <input
            name="plannedStart"
            type="datetime-local"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium sm:col-span-2">
          Adresa / popis místa
          <input
            name="address"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            placeholder="Stavba XY, ulice…"
          />
        </label>

        <label className="block text-sm font-medium">
          Objem (m³)
          <input
            name="volumeM3"
            type="number"
            step="0.1"
            min="0.1"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            defaultValue={6}
          />
        </label>

        <label className="block text-sm font-medium">
          Typ betonu
          <select name="concreteTypeId" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            {props.concreteTypes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.grade ? ` (${c.grade})` : ""}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Vozidlo
          <select name="vehicleId" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            {props.vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.licensePlate} · {v.kind}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Řidič
          <select name="driverId" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
            {props.drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <div className="text-sm font-medium">Místo vykládky (klik na mapu)</div>
        <p className="mt-1 text-xs text-zinc-500">
          Souřadnice: {lat.toFixed(5)}, {lng.toFixed(5)}
        </p>
        <div className="mt-2" key={plantId}>
          <MapPicker
            center={center}
            marker={marker}
            onChange={(la, ln) => {
              setLat(la);
              setLng(ln);
            }}
          />
        </div>
      </div>

      <input type="hidden" name="deliveryLat" value={lat} readOnly />
      <input type="hidden" name="deliveryLng" value={lng} readOnly />

      <button
        type="submit"
        className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Vytvořit objednávku (blok auta podle odhadu)
      </button>
    </form>
  );
}

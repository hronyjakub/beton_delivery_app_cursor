import type { PredictionProfile, VehicleKind } from "@prisma/client";

const ALPHA = 0.25;

const DEFAULTS: Record<
  VehicleKind,
  {
    driveOutMinPerKm: number;
    driveBackMinPerKm: number;
    unloadBaseMin: number;
    unloadPerM3: number;
    bufferFrac: number;
  }
> = {
  TIPPER: {
    driveOutMinPerKm: 1.35,
    driveBackMinPerKm: 1.2,
    unloadBaseMin: 12,
    unloadPerM3: 2.8,
    bufferFrac: 0.15,
  },
  MIXER: {
    driveOutMinPerKm: 1.45,
    driveBackMinPerKm: 1.25,
    unloadBaseMin: 18,
    unloadPerM3: 3.5,
    bufferFrac: 0.12,
  },
  PUMP: {
    driveOutMinPerKm: 1.5,
    driveBackMinPerKm: 1.3,
    unloadBaseMin: 35,
    unloadPerM3: 4.2,
    bufferFrac: 0.18,
  },
};

function volPow(volumeM3: number) {
  return Math.pow(Math.max(volumeM3, 0.1), 0.85);
}

export function unloadHeuristic(kind: VehicleKind, volumeM3: number) {
  const d = DEFAULTS[kind];
  return d.unloadBaseMin + d.unloadPerM3 * volPow(volumeM3);
}

export function estimateMinutes(params: {
  kind: VehicleKind;
  distanceKm: number;
  volumeM3: number;
  profile: PredictionProfile | null;
}) {
  const { kind, distanceKm, volumeM3, profile } = params;
  const d = DEFAULTS[kind];
  const dk = Math.max(distanceKm, 0.5);

  const driveOutPerKm = profile?.emaDriveOutMinPerKm ?? d.driveOutMinPerKm;
  const driveBackPerKm = profile?.emaDriveBackMinPerKm ?? d.driveBackMinPerKm;
  const unloadScale = profile?.emaUnloadScale ?? 1;

  const driveOutMin = Math.round(dk * driveOutPerKm);
  const driveBackMin = Math.round(dk * driveBackPerKm);
  const unloadMin = Math.round(unloadHeuristic(kind, volumeM3) * unloadScale);
  const subtotal = driveOutMin + unloadMin + driveBackMin;
  const bufferMin = Math.max(5, Math.round(subtotal * d.bufferFrac));

  return {
    driveOutMin,
    unloadMin,
    driveBackMin,
    bufferMin,
    totalMin: driveOutMin + unloadMin + driveBackMin + bufferMin,
  };
}

export function observedRates(params: {
  kind: VehicleKind;
  distanceKm: number;
  volumeM3: number;
  driveOutMin: number;
  unloadMin: number;
  driveBackMin: number;
}) {
  const dk = Math.max(params.distanceKm, 0.5);
  const h = Math.max(unloadHeuristic(params.kind, params.volumeM3), 1);
  return {
    driveOutMinPerKm: params.driveOutMin / dk,
    driveBackMinPerKm: params.driveBackMin / dk,
    unloadScale: params.unloadMin / h,
  };
}

export function mergeEma(
  prev: number | null,
  observed: number,
  sampleCount: number,
): number {
  if (prev == null || sampleCount === 0) return observed;
  return ALPHA * observed + (1 - ALPHA) * prev;
}

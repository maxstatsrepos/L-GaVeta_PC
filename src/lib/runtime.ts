import { ElectronRepository } from "./electronRepository";
import type { LaGabtaBridge } from "./nativeBridge";
import type { IDatabaseRepository } from "./repository";

export function createRepository(): IDatabaseRepository {
  const bridge = window.laGabta as LaGabtaBridge | undefined;
  if (!bridge) {
    throw new Error("Esta version solo funciona en la aplicacion de escritorio L´GaVeta.");
  }
  return new ElectronRepository(bridge);
}
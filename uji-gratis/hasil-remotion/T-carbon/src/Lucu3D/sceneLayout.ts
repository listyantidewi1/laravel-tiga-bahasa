import * as THREE from "three";

export const LAPTOP_POS: [number, number, number] = [-0.68, 0.015, 0.35];
export const LAPTOP_ROT_Y = 0.68;
export const HINGE_LOCAL_POS: [number, number, number] = [0, 0.05, -0.2];
export const SCREEN_TILT_X = -0.24; // Terbuka sedikit miring ke belakang (~104 derajat)
export const SCREEN_CENTER_FROM_HINGE: [number, number, number] = [
  0, 0.42, 0.022,
];

/**
 * Menghitung posisi dunia dan rotasi Euler dunia untuk permukaan depan tengah layar laptop,
 * termasuk guncangan (shake) laptop jika ada.
 */
export const getScreenSurfaceTransform = (shakeX = 0, shakeZ = 0) => {
  const laptopMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3(
      LAPTOP_POS[0] + shakeX,
      LAPTOP_POS[1],
      LAPTOP_POS[2] + shakeZ,
    ),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, LAPTOP_ROT_Y, 0)),
    new THREE.Vector3(1, 1, 1),
  );

  const hingeMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3(...HINGE_LOCAL_POS),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(SCREEN_TILT_X, 0, 0)),
    new THREE.Vector3(1, 1, 1),
  );

  const surfaceLocalMatrix = new THREE.Matrix4().makeTranslation(
    SCREEN_CENTER_FROM_HINGE[0],
    SCREEN_CENTER_FROM_HINGE[1],
    SCREEN_CENTER_FROM_HINGE[2],
  );

  const finalMatrix = laptopMatrix
    .clone()
    .multiply(hingeMatrix)
    .multiply(surfaceLocalMatrix);

  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  finalMatrix.decompose(pos, quat, scale);

  const euler = new THREE.Euler().setFromQuaternion(quat);

  return {
    position: [pos.x, pos.y, pos.z] as [number, number, number],
    rotation: [euler.x, euler.y, euler.z] as [number, number, number],
  };
};

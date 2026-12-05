declare module 'jsfeat' {
  export interface Matrix {
    cols: number;
    rows: number;
    data: Uint8Array;
  }

  export interface Keypoint {
    x: number;
    y: number;
    score: number;
    angle: number;
  }

  const jsfeat: {
    U8C1_t: number;
    matrix_t: new (columns: number, rows: number, type: number) => Matrix;
    keypoint_t: new () => Keypoint;
    yape06: { detect(image: Matrix, points: Keypoint[], border: number): number };
    orb: { describe(image: Matrix, points: Keypoint[], count: number, descriptors: Matrix): void };
  };
  export default jsfeat;
}

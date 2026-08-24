export class Ne555Astable {
  // r1 and r2 in Ohms, c in Farads
  constructor(public r1: number, public r2: number, public c: number) {}

  get frequency(): number {
    return 1.44 / ((this.r1 + 2 * this.r2) * this.c);
  }

  get dutyCycle(): number {
    return (this.r1 + this.r2) / (this.r1 + 2 * this.r2);
  }
}

/** Carries the scroll to the machine and the camera back to the page, sixty times a second, without re-rendering either. */
export class RideSignal {
  /** Where the scroll is. */
  progress = 0;
  /** Where the camera has got to. It follows a little behind. */
  shown = 0;
  private jumping = false;

  scrolledTo(progress: number): void {
    this.progress = progress;
  }
  cameraAt(shown: number): void {
    this.shown = shown;
  }
  /** Back to the start, without flying there. */
  restart(): void {
    this.progress = this.shown = 0;
    this.jumping = true;
  }
  takeJump(): boolean {
    const { jumping } = this;
    this.jumping = false;
    return jumping;
  }
}

/** Synthesised atmosphere only: no copyrighted recordings are embedded. */
class FrequencyEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private started = false

  async toggle(on: boolean): Promise<boolean> {
    try {
      if (!this.started) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Ctx) return false
        this.ctx = new Ctx()
        await this.ctx.resume()
        this.master = this.ctx.createGain()
        this.master.gain.value = 0.0001
        this.master.connect(this.ctx.destination)
        const filter = this.ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 420
        filter.Q.value = 4
        ;[55, 82.41, 110].forEach((frequency, index) => {
          const oscillator = this.ctx!.createOscillator()
          const gain = this.ctx!.createGain()
          oscillator.type = index === 0 ? 'sine' : 'triangle'
          oscillator.frequency.value = frequency
          gain.gain.value = index === 0 ? 0.11 : 0.028
          oscillator.connect(gain)
          gain.connect(filter)
          oscillator.start()
        })
        filter.connect(this.master)
        this.started = true
      }
      if (!this.ctx || !this.master) return false
      if (this.ctx.state === 'suspended') await this.ctx.resume()
      this.master.gain.cancelScheduledValues(this.ctx.currentTime)
      this.master.gain.linearRampToValueAtTime(on ? 0.45 : 0.0001, this.ctx.currentTime + 0.25)
      return true
    } catch {
      // Browsers can reject audio creation/resume due to permissions or device state.
      return false
    }
  }

  ping(frequency = 440, seconds = 0.35) {
    if (!this.ctx || !this.master) return
    const time = this.ctx.currentTime
    const oscillator = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, time)
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(60, frequency * 0.58), time + seconds)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.16, time + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + seconds)
    oscillator.connect(gain)
    gain.connect(this.master)
    oscillator.start(time)
    oscillator.stop(time + seconds + 0.04)
  }
}

export const frequency = new FrequencyEngine()

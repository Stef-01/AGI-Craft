// Simple Audio Synthesizer for AGI-Craft
// Uses Web Audio API to generate sci-fi sound effects without external files

class AudioController {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private enabled: boolean = true;

    constructor() {
        try {
            // Initialize on first user interaction to respect autoplay policies
            window.addEventListener('click', () => this.init(), { once: true });
            window.addEventListener('keydown', () => this.init(), { once: true });
        } catch (e) {
            console.error('Audio support not available', e);
        }
    }

    private init() {
        if (this.ctx) return;
        const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // Master volume
        this.masterGain.connect(this.ctx.destination);
    }

    public setEnabled(enabled: boolean) {
        this.enabled = enabled;
    }

    private createOscillator(type: OscillatorType, freq: number, duration: number, startTime: number = 0) {
        if (!this.ctx || !this.masterGain || !this.enabled) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(this.ctx.currentTime + startTime);
        osc.stop(this.ctx.currentTime + startTime + duration);
    }

    // SFX Presets

    public playHover() {
        // High-tech chirp
        this.createOscillator('sine', 800, 0.05);
    }

    public playPickup() {
        // Magnetic hum
        this.createOscillator('triangle', 200, 0.1);
        this.createOscillator('sine', 400, 0.1);
    }

    public playDrop() {
        // Soft click
        this.createOscillator('sine', 600, 0.05);
    }

    public playCombineStart() {
        // Energy buildup
        if (!this.ctx || !this.masterGain || !this.enabled) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 0.4);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.2);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    public playSuccess() {
        // Satisfying chime
        this.createOscillator('sine', 440, 0.3, 0); // A4
        this.createOscillator('sine', 554, 0.3, 0.1); // C#5
        this.createOscillator('sine', 659, 0.6, 0.2); // E5
    }

    public playFail() {
        // Low buzz
        this.createOscillator('sawtooth', 150, 0.2);
        this.createOscillator('sawtooth', 100, 0.2, 0.1);
    }

    public playDiscovery() {
        // Epic swell
        if (!this.ctx || !this.masterGain || !this.enabled) return;

        const frequencies = [261.63, 329.63, 392.00, 523.25]; // C Major chord
        frequencies.forEach((freq, i) => {
            const osc = this.ctx!.createOscillator();
            const gain = this.ctx!.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);

            gain.gain.setValueAtTime(0, this.ctx!.currentTime);
            gain.gain.linearRampToValueAtTime(0.1, this.ctx!.currentTime + 0.5);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx!.currentTime + 2.0);

            osc.connect(gain);
            gain.connect(this.masterGain!);
            osc.start(this.ctx!.currentTime + i * 0.1);
            osc.stop(this.ctx!.currentTime + 2.5);
        });
    }
}

export const audio = new AudioController();

/* =========================================================================
   SOUND EFFECTS
   -------------------------------------------------------------------------
   Retro "chiptune" blips generated in the browser with the Web Audio API.

   Play a sound from any script:   SFX.play('folder');
   Add a new sound: add an entry to `sounds` below. Each sound is one or more
   tones played in sequence:
       freq     starting pitch in Hz (higher = higher pitch)
       to       optional ending pitch, for a slide up/down
       duration seconds
       type     'square' (classic 8-bit), 'triangle' (softer), 'sawtooth' (buzzy)
       delay    seconds to wait before this tone starts

   Want to use a recorded file (.mp3/.wav) instead? Replace a sound's entry
   with { file: 'assets/sounds/click.mp3' }.
   ========================================================================= */

const SOUND_DEFAULT_ON = true;
const SOUND_VOLUME = 0.05; // keep this low: 0.02 (subtle) to 0.1 (loud)

const SFX = (() => {
    const sounds = {
        // Folder opens: quick two-note rise
        folder: [
            { freq: 523, duration: 0.06 },
            { freq: 784, duration: 0.1, delay: 0.06 }
        ],
        // Arrow clicked: downward "whoop"
        arrow: [
            { freq: 880, to: 330, duration: 0.14 }
        ],
        // Opening a project / next page: quick upward "warp" (keep it short;
        // the page waits ~0.2s for it before navigating, see script.js)
        navigate: [
            { freq: 392, to: 784, duration: 0.09 },
            { freq: 784, to: 1568, duration: 0.11, delay: 0.08 }
        ],
        // Theme switched: soft upward chirp
        toggle: [
            { freq: 440, to: 880, duration: 0.08, type: 'triangle' }
        ],
        // Sound turned back on: little three-note jingle
        unmute: [
            { freq: 523, duration: 0.05, type: 'triangle' },
            { freq: 659, duration: 0.05, type: 'triangle', delay: 0.05 },
            { freq: 784, duration: 0.09, type: 'triangle', delay: 0.1 }
        ]
    };

    let context = null;
    let enabled = SOUND_DEFAULT_ON;
    try {
        const saved = localStorage.getItem('sound');
        if (saved) enabled = saved === 'on';
    } catch (e) { /* storage blocked: use default */ }

    // Browsers only allow audio after the visitor interacts with the page,
    // so the audio engine is created on the first sound, which always
    // happens inside a click or key press.
    function getContext() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        context ??= new AudioContext();
        if (context.state === 'suspended') context.resume();
        return context;
    }

    function playTone(ctx, { freq, to, duration, type = 'square', delay = 0 }) {
        const start = ctx.currentTime + delay;
        const end = start + duration;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, start);
        if (to) oscillator.frequency.exponentialRampToValueAtTime(to, end);

        // Fade out quickly so tones end without a click
        gain.gain.setValueAtTime(SOUND_VOLUME, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);

        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(end);
    }

    const fileCache = {};

    function playFile(src) {
        fileCache[src] ??= new Audio(src);
        const audio = fileCache[src].cloneNode();
        audio.volume = Math.min(1, SOUND_VOLUME * 10);
        audio.play().catch(() => { /* blocked or missing file */ });
    }

    return {
        play(name) {
            if (!enabled) return;
            const sound = sounds[name];
            if (!sound) return;
            if (sound.file) return playFile(sound.file);

            const ctx = getContext();
            if (ctx) sound.forEach(tone => playTone(ctx, tone));
        },

        get enabled() {
            return enabled;
        },

        setEnabled(value) {
            enabled = value;
            try {
                localStorage.setItem('sound', value ? 'on' : 'off');
            } catch (e) { /* storage blocked: applies to this page only */ }
        }
    };
})();

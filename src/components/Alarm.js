export function playAlarm(){

    const ctx = new (

        window.AudioContext ||

        window.webkitAudioContext

    )();

    function beep(time,freq){

        const osc = ctx.createOscillator();

        const gain = ctx.createGain();

        osc.connect(gain);

        gain.connect(ctx.destination);

        osc.frequency.value=freq;

        osc.type="square";

        gain.gain.value=0.2;

        osc.start(ctx.currentTime+time);

        osc.stop(ctx.currentTime+time+0.18);

    }

    beep(0,900);

    beep(0.25,900);

    beep(0.50,900);

    beep(0.75,900);

}
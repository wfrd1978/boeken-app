// Een foto verkleinen tot hooguit ongeveer 300 kB, zodat hij straks ook gratis kan synchroniseren.
// Wacht op een beeld. `decode()` blijft soms hangen, `onload` niet.
export const laadBeeld = (src) =>
  new Promise((klaar, fout) => {
    const beeld = new Image();
    beeld.onload = () => klaar(beeld);
    beeld.onerror = () => fout(new Error('beeld'));
    beeld.src = src;
  });

const GRENS = 400_000; // tekens in de data-url, ongeveer 300 kB

export async function verkleinFoto(bestand) {
  const adres = URL.createObjectURL(bestand);
  try {
    const beeld = await laadBeeld(adres);
    const vel = document.createElement('canvas');
    for (let maat = 1600, kwaliteit = 0.82; ; maat *= 0.8, kwaliteit = Math.max(0.6, kwaliteit - 0.07)) {
      const schaal = Math.min(1, maat / Math.max(beeld.naturalWidth, beeld.naturalHeight));
      vel.width = Math.max(1, Math.round(beeld.naturalWidth * schaal));
      vel.height = Math.max(1, Math.round(beeld.naturalHeight * schaal));
      const pen = vel.getContext('2d');
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, vel.width, vel.height);
      pen.drawImage(beeld, 0, 0, vel.width, vel.height);
      const uit = vel.toDataURL('image/jpeg', kwaliteit);
      if (uit.length <= GRENS || maat < 300) return uit;
    }
  } finally {
    URL.revokeObjectURL(adres);
  }
}

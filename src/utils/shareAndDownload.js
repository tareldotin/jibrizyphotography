export async function sharePhoto(photo, notify) {
  const shareUrl = `${window.location.origin}/?photo=${encodeURIComponent(photo.id)}`;
  const shareData = {
    title: `${photo.title} — Jibrizy Photography`,
    text: `${photo.title} | ${photo.device || 'Shoot on Samsung S25 Ultra'}`,
    url: shareUrl,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      notify?.('Shared successfully!');
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    notify?.('Photo link copied to clipboard!');
  } catch {
    notify?.('Copy this link: ' + shareUrl);
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function downloadPhoto(photo, notify) {
  const safeName =
    (photo.title || 'jibrizy-photo').replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'jibrizy-photo';

  try {
    notify?.('Preparing PNG download...');
    const img = await loadImage(photo.imageUrl);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) throw new Error('PNG conversion failed');

    const url = URL.createObjectURL(pngBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    notify?.('Downloaded as PNG!');
  } catch {
    try {
      const res = await fetch(photo.imageUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
    }
  }
}

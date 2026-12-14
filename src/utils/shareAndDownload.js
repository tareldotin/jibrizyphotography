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

export async function downloadPhoto(photo, notify) {
  const safeName =
    (photo.title || 'jibrizy-photo').replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'jibrizy-photo';

  if (photo.imageUrl?.startsWith('/uploads/')) {
    const a = document.createElement('a');
    a.href = `/api/photos/${encodeURIComponent(photo.id)}/download`;
    a.download = `${safeName}.webp`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    notify?.('Downloading full-quality capture...');
    return;
  }

  // Fallback for external/sample images
  try {
    notify?.('Preparing high-res download...');
    const res = await fetch(photo.imageUrl);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {
    window.open(photo.imageUrl, '_blank', 'noopener,noreferrer');
  }
}

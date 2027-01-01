let loading;
export function loadMaps() {
  const key = import.meta.env.VITE_GOOGLE_MAPS_KEY;
  if (!key) return Promise.reject(new Error('Google Maps key is missing in frontend/.env'));
  return loading ??= new Promise((resolve, reject) => {
    window.mapsReady = resolve;
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=mapsReady`;
    s.onerror = () => { loading = null; reject(new Error('Google Maps did not load')); };
    document.head.append(s);
  });
}

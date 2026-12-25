'use strict';
const icon=(()=>{
  const paths={
    story:'<path fill="currentColor" d="M1 3h2V2h5v1h1v1h1V3h1V2h5v1h2v13h-7v1H8v-1H1z"/><path fill="#131c35" d="M3 4h4v1h1v9H7v-1H3zM16 4h-4v1h-1v9h1v-1h4z"/><path fill="currentColor" d="M4 6h3v1H4zM4 9h3v1H4zM12 6h3v1h-3zM12 9h3v1h-3z"/>',
    arena:'<path fill="currentColor" d="M1 1h4v1h1v1h1v1h1v1h1v1h1V5h1V4h1V3h1V2h1V1h4v4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h2V9h2v3h-1v1h-1v1h2v1h2v3h-3v-2h-1v-2h-1v1h-1v1H9v-2h2v-2H8v2h2v2H7v-1H6v-1H5v2H4v2H1v-3h2v-1h2v-1H4v-1H3V9h2v2h2v-1H6V9H5V8H4V7H3V6H2V5H1Z"/><path fill="#0a1120" d="M3 3h2v2H3zM5 5h2v2H5zM7 7h2v2H7zM14 3h2v2h-2zM12 5h2v2h-2zM10 7h2v2h-2z"/>',
    hero:'<path fill="currentColor" d="M5 1h9v1h2v2h1v8h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V4h1V2h2z"/><path fill="#101728" d="M4 7h3v1h2v2H7V9H4zm11 0h-3v1h-2v2h2V9h3zM8 12h1v4H8zm2 0h1v4h-1z"/>',
    shop:'<path fill="currentColor" d="M3 2h13v2h1v2h1v2h1v2h-2v7H2v-7H0V8h1V6h1V4h1Z"/><path fill="#101728" d="M5 4h2v4H5zM9 4h1v4H9zM12 4h2v4h-2zM4 10h3v5H4zm5 0h6v3H9z"/>',
    settings:'<path fill="currentColor" fill-rule="evenodd" d="M7 1h5v3h2V3h2v2h1v2h-2v1h3v4h-3v1h2v2h-1v1h-2v-1h-2v3H7v-3H5v1H3v-1H2v-2h2v-1H1V8h3V7H2V5h1V3h2v1h2z M8 7v1H7v3h1v1h3v-1h1V8h-1V7z"/>',
    audio:'<path fill="currentColor" d="M1 7h4V6h1V5h1V4h1V3h2v13H8v-1H7v-1H6v-1H5v-1H1zm11-1h2v2h1v3h-1v2h-2zm3-3h2v2h1v2h1v5h-1v2h-1v2h-2v-2h1v-2h1V7h-1V5h-1z"/>',
    mute:'<path fill="currentColor" d="M1 7h4V6h1V5h1V4h1V3h2v13H8v-1H7v-1H6v-1H5v-1H1zm11-1h2v2h2V6h2v2h-2v3h2v2h-2v-2h-2v2h-2v-2h2V8h-2z"/>',
    coin:'<path fill="#ad550d" d="M6 1h7v1h2v2h2v2h1v8h-2v2h-2v2H5v-2H3v-2H1V6h1V4h2V2h2Z"/><path fill="#ffbe16" d="M6 1h7v1h2v2h2v2h1v6h-2v2h-2v2H5v-2H3v-2H1V6h1V4h2V2h2Z"/><path fill="#fff49f" d="M6 1h7v2H6zM4 3h2v2H4zM2 5h2v6H2z"/><path fill="#d67b0e" d="M7 4h5v1h2v7h-2v1H7v-1H5V6h2z"/><path fill="#ffe252" d="M7 6h5v6H7z"/><path fill="#fff3ae" d="M7 6h2v5H7z"/>',
    diamond:'<path fill="#0073c1" d="M4 3h11v1h2v2h2v4h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V6h2V4h2Z"/><path fill="#30ceff" d="M4 3h11v1h2v2h2v2H0V6h2V4h2zM5 9h8v2h-2v4H8v-2H7v-2H5z"/><path fill="#b1faff" d="M4 3h5v2H5v2H2V5h2zM6 8h6v2H6z"/><path fill="#138ded" d="M10 3h2v2h2v2h-2V5h-2zM1 9h4v2H1z"/>',
    full:'<path fill="currentColor" d="M2 2h6v2H4v4H2zm9 0h6v6h-2V4h-4zM2 11h2v4h4v2H2zm13 0h2v6h-6v-2h4z"/>',
    keyboard:'<path stroke="currentColor" stroke-width="1.6" fill="none" d="M1 4h17v12H1z"/><path fill="currentColor" d="M3 6h2v2H3zm4 0h2v2H7zm4 0h2v2h-2zm4 0h1v2h-1zM3 9h2v2H3zm4 0h2v2H7zm4 0h2v2h-2zm4 0h1v2h-1zM5 12h9v2H5z"/>',
    terminal:'<path fill="currentColor" d="M1 4h2v2H1zm2 2h2v2H3zm2 2h2v3H5zm-2 3h2v2H3zm-2 2h2v2H1zm8 0h9v2H9z"/>',
    film:'<path fill="currentColor" fill-rule="evenodd" d="M1 2h17v15H1zm2 2v2h2V4zm5 0v2h3V4zm6 0v2h2V4zM3 13v2h2v-2zm5 0v2h3v-2zm6 0v2h2v-2zM7 6v7l6-3.5z"/>',
    play:'<path fill="currentColor" d="M3 1h3v2h3v2h3v2h3v2h2v2h-2v2h-3v2H9v2H6v1H3Z"/>',
    pause:'<path fill="currentColor" d="M3 2h5v15H3zm8 0h5v15h-5z"/>',
    down:'<path fill="currentColor" d="M2 6h15v2h-2v2h-2v2h-2v2H8v-2H6v-2H4V8H2z"/>',
    close:'<path stroke="currentColor" stroke-width="2.6" d="m3 3 13 13M16 3 3 16"/>',
    die:'<path fill="currentColor" fill-rule="evenodd" d="M3 1h13v2h2v13h-2v2H3v-2H1V3h2ZM4 4v3h3V4zm8 0v3h3V4zM8 8v3h3V8zm-4 4v3h3v-3zm8 0v3h3v-3z"/>',
    prev:'<path fill="currentColor" d="M11 2h4v3h-3v3H9v3h3v3h3v3h-4v-2H8v-3H5V7h3V4h3z"/>',
    next:'<path fill="currentColor" transform="translate(19 0) scale(-1 1)" d="M11 2h4v3h-3v3H9v3h3v3h3v3h-4v-2H8v-3H5V7h3V4h3z"/>',
    swap:'<path fill="currentColor" d="M2 5h10V2h2v2h2v2h2v1h-2v2h-2v1h-2V7H2zm15 7H7V9H5v2H3v1H1v2h2v2h2v1h2v-3h10z"/>',
    cpu:'<path fill="currentColor" fill-rule="evenodd" d="M8 1h3v4h5v2h2v8h-2v2H3v-2H1V7h2V5h5ZM5 9v3h3V9zm6 0v3h3V9z"/>',
    person:'<path fill="currentColor" d="M6 2h7v2h1v4h-1v2H6V8H5V4h1zM4 11h11v1h2v5H2v-5h2z"/>',
    level:'<path fill="currentColor" d="M2 11h3v6H2zm6-5h3v11H8zm6-4h3v15h-3z"/>',
    check:'<path fill="none" stroke="currentColor" stroke-width="3" d="m2 9 5 5 10-10"/>'
  };
  return k=>'<svg class="ico" viewBox="0 0 19 19" aria-hidden="true" shape-rendering="crispEdges">'+paths[k]+'</svg>';
})();

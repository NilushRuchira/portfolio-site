/** Where a visitor's choice about animations is kept in their browser: 'on', 'off', or nothing to follow their system. */
export const motionKey = 'nilushos.motion';

/** Runs in the page's head, before anything is drawn. */
export const restoreMotionChoice = `try{var m=localStorage.getItem('${motionKey}');if(m==='on'||m==='off')document.documentElement.dataset.motion=m}catch{}`;

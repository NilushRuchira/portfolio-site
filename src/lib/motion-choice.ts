/** Where a visitor's choice to see animations is kept in their browser. */
export const motionKey = 'nilushos.motion';

/** Runs in the page's head, before anything is drawn. */
export const restoreMotionChoice = `try{if(localStorage.getItem('${motionKey}')==='on')document.documentElement.dataset.motion='on'}catch{}`;

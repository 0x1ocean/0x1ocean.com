// What the parts need to know about each other right now.
export const state = {
  busy: false,     // the shell is answering
  infected: false, // the virus prank is running
  takeover: false, // something owns the whole screen (rm -rf /, hack)
  root: false,     // the visitor solved the CTF
  god: false,      // konami code
  vim: false,      // the visitor is stuck in vim
};
// Anything that grabs the whole screen: clicks and keys in the shell wait.
export const away = () => state.infected || state.takeover;

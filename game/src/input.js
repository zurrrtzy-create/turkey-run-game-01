// Keyboard + mouse + touch input for Gobble Dash.
// Tracks held keys, and queues "pressed" events the game loop consumes.
'use strict';

function Input(canvas) {
  this.keys = {};
  this.pressed = [];
  this.mouseX = 0;
  this.mouseY = 0;
  this.mouseClicked = false;
  const self = this;

  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) e.preventDefault();
    if (!e.repeat) self.pressed.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    self.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true;
  });
  window.addEventListener('keyup', function (e) {
    self.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false;
  });
  canvas.addEventListener('mousemove', function (e) {
    const r = canvas.getBoundingClientRect();
    self.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    self.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', function (e) {
    e.preventDefault();
    self.mouseClicked = true;
    self.pressed.push('click');
  });
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    self.mouseClicked = true;
    self.pressed.push('click');
  }, { passive: false });
  window.addEventListener('blur', function () { self.keys = {}; });
}

Input.prototype.isDown = function (key) { return !!this.keys[key]; };

// True if the key was pressed since the last consume (also matches aliases).
Input.prototype.wasPressed = function (names) {
  for (let i = 0; i < this.pressed.length; i++) {
    if (names.indexOf(this.pressed[i]) >= 0) return true;
  }
  return false;
};

Input.prototype.consume = function () { this.pressed = []; this.mouseClicked = false; };

// Convenience groups used by the game loop.
Input.prototype.jumpPressed = function () {
  return this.wasPressed(['ArrowUp', 'w', ' ', 'click']);
};
Input.prototype.duckHeld = function () {
  return this.isDown('ArrowDown') || this.isDown('s');
};
Input.prototype.confirmPressed = function () {
  return this.wasPressed(['Enter', ' ', 'click']);
};

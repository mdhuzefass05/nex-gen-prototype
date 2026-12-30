import { icon } from './icons.mjs';

// The ripples share the photograph's coordinate system, including when cropped on phones.
export const lake = `<div class="still">
  <svg class="reflection" viewBox="1107 485 175 178" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1160 495h73 M1175 508h57 M1195 522h36 M1181 538h82 M1118 553h127 M1147 567h99 M1113 587h154 M1141 605h101 M1117 620h129 M1168 639h69 M1180 650h53"/>
    <path d="M1171 501h58 M1194 515h32 M1201 528h40 M1150 544h94 M1121 562h140 M1143 578h96 M1134 597h133 M1107 613h149 M1148 631h114 M1176 645h59"/>
    <path d="M1181 498h34 M1193 513h33 M1200 532h41 M1148 550h94 M1145 559h105 M1114 573h146 M1119 592h131 M1148 608h102 M1137 626h111 M1152 635h95 M1192 655h51"/>
  </svg>
</div>`;

const motionLabel = () =>
  document.body.hasAttribute('data-paused') ? 'Play background motion' : 'Pause background motion';
export const motionButton = (id) =>
  `<button type="button" id="${id}" class="motion" aria-label="${motionLabel()}">${icon('pause')}${icon('play')}</button>`;

export function setupCinema() {
  document.querySelector('#loginScene').innerHTML = lake;
  document.querySelector('#loginMotion').innerHTML = motionButton('posterMotion');
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.motion')) return;
    document.body.toggleAttribute('data-paused');
    document.querySelectorAll('.motion').forEach((button) => {
      button.setAttribute('aria-label', motionLabel());
    });
  });
}

<template>
  <Transition
    :css="false"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
  >
    <slot />
  </Transition>
</template>

<script setup lang="ts">
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ENTER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const LEAVE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

function onBeforeEnter(el: Element) {
  const node = el as HTMLElement;
  if (prefersReducedMotion()) return;
  node.style.overflow = 'hidden';
  node.style.height = '0px';
  node.style.opacity = '0';
  node.style.transformOrigin = 'top center';
  node.style.transform = 'scale(0.978) translateY(-6px)';
  node.style.willChange = 'height, opacity, transform';
}

function onEnter(el: Element, done: () => void) {
  const node = el as HTMLElement;
  if (prefersReducedMotion()) {
    done();
    return;
  }
  const targetHeight = node.scrollHeight;
  // Force reflow so the browser registers height: 0 before transitioning
  void node.offsetHeight;
  node.style.transition = `height 320ms ${ENTER_EASE}, opacity 260ms ${ENTER_EASE}, transform 340ms ${ENTER_EASE}`;
  node.style.height = `${targetHeight}px`;
  node.style.opacity = '1';
  node.style.transform = 'scale(1) translateY(0px)';

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    node.removeEventListener('transitionend', onEnd);
    done();
  };
  const onEnd = (e: TransitionEvent) => {
    if (e.target === node && e.propertyName === 'height') finish();
  };
  node.addEventListener('transitionend', onEnd);
  setTimeout(finish, 370);
}

function onAfterEnter(el: Element) {
  const node = el as HTMLElement;
  node.style.transition = '';
  node.style.height = 'auto';
  node.style.overflow = 'visible';
  node.style.opacity = '';
  node.style.transform = '';
  node.style.transformOrigin = '';
  node.style.willChange = '';
}

function onBeforeLeave(el: Element) {
  const node = el as HTMLElement;
  if (prefersReducedMotion()) return;
  node.style.overflow = 'hidden';
  node.style.height = `${node.scrollHeight}px`;
  node.style.opacity = '1';
  node.style.transformOrigin = 'top center';
  node.style.transform = 'scale(1) translateY(0px)';
  node.style.willChange = 'height, opacity, transform';
}

function onLeave(el: Element, done: () => void) {
  const node = el as HTMLElement;
  if (prefersReducedMotion()) {
    done();
    return;
  }
  void node.offsetHeight;
  node.style.transition = `height 240ms ${LEAVE_EASE}, opacity 190ms ${LEAVE_EASE}, transform 240ms ${LEAVE_EASE}`;
  node.style.height = '0px';
  node.style.opacity = '0';
  node.style.transform = 'scale(0.982) translateY(-4px)';

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    node.removeEventListener('transitionend', onEnd);
    done();
  };
  const onEnd = (e: TransitionEvent) => {
    if (e.target === node && e.propertyName === 'height') finish();
  };
  node.addEventListener('transitionend', onEnd);
  setTimeout(finish, 290);
}

function onAfterLeave(el: Element) {
  const node = el as HTMLElement;
  node.style.transition = '';
  node.style.height = '';
  node.style.overflow = '';
  node.style.opacity = '';
  node.style.transform = '';
  node.style.transformOrigin = '';
  node.style.willChange = '';
}
</script>

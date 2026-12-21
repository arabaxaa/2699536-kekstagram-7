const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;
const DEFAULT_EFFECT = 'none';

const EFFECTS = {
  none: { min: 0, max: 100, step: 1, filter: 'none', unit: '' },
  chrome: { min: 0, max: 1, step: 0.1, filter: 'grayscale', unit: '' },
  sepia: { min: 0, max: 1, step: 0.1, filter: 'sepia', unit: '' },
  marvin: { min: 0, max: 100, step: 1, filter: 'invert', unit: '%' },
  phobos: { min: 0, max: 3, step: 0.1, filter: 'blur', unit: 'px' },
  heat: { min: 1, max: 3, step: 0.1, filter: 'brightness', unit: '' },
};

const uploadForm = document.querySelector('.img-upload__form');
const scaleValue = uploadForm.querySelector('.scale__control--value');
const scaleSmaller = uploadForm.querySelector('.scale__control--smaller');
const scaleBigger = uploadForm.querySelector('.scale__control--bigger');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectLevel = uploadForm.querySelector('.img-upload__effect-level');
const effectSlider = uploadForm.querySelector('.effect-level__slider');
const effectValue = uploadForm.querySelector('.effect-level__value');
const effectsRadios = uploadForm.querySelectorAll('.effects__radio');

let currentScale = MAX_SCALE;
let currentEffect = DEFAULT_EFFECT;

const updateScale = (value) => {
  currentScale = value;
  scaleValue.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / 100})`;
};

const applyEffect = (effectName, value) => {
  const effect = EFFECTS[effectName];
  previewImage.style.filter = `${effect.filter}(${value}${effect.unit})`;
};

const onScaleSmallerClick = () => {
  if (currentScale > MIN_SCALE) {
    updateScale(currentScale - SCALE_STEP);
  }
};

const onScaleBiggerClick = () => {
  if (currentScale < MAX_SCALE) {
    updateScale(currentScale + SCALE_STEP);
  }
};

const updateSliderOptions = (effectName) => {
  const effect = EFFECTS[effectName];

  if (effectName === DEFAULT_EFFECT) {
    effectLevel.classList.add('hidden');
    effectSlider.style.display = 'none';
    previewImage.style.filter = 'none';
    effectValue.value = MAX_SCALE;
    return;
  }

  effectLevel.classList.remove('hidden');
  effectSlider.style.display = 'block';

  effectSlider.noUiSlider.updateOptions({
    range: { min: effect.min, max: effect.max },
    start: effect.max,
    step: effect.step,
  });

  effectSlider.noUiSlider.set(effect.max);
  applyEffect(effectName, effect.max);
};

const onSliderUpdate = (values, handle) => {
  if (currentEffect === DEFAULT_EFFECT) {
    return;
  }

  const value = values[handle];
  effectValue.value = parseFloat(value);
  applyEffect(currentEffect, value);
};

const onEffectChange = (evt) => {
  currentEffect = evt.target.value;
  updateSliderOptions(currentEffect);
};

noUiSlider.create(effectSlider, {
  range: { min: 0, max: 100 },
  start: 100,
  step: 1,
  connect: 'lower',
});

effectSlider.noUiSlider.on('update', onSliderUpdate);

const initEffects = () => {
  scaleSmaller.addEventListener('click', onScaleSmallerClick);
  scaleBigger.addEventListener('click', onScaleBiggerClick);
  effectsRadios.forEach((radio) => radio.addEventListener('change', onEffectChange));
};

const destroyEffects = () => {
  scaleSmaller.removeEventListener('click', onScaleSmallerClick);
  scaleBigger.removeEventListener('click', onScaleBiggerClick);
  effectsRadios.forEach((radio) => radio.removeEventListener('change', onEffectChange));
};

const resetEffects = () => {
  updateScale(MAX_SCALE);
  currentEffect = DEFAULT_EFFECT;
  document.querySelector('#effect-none').checked = true;
  updateSliderOptions(DEFAULT_EFFECT);
};

export { initEffects, destroyEffects, resetEffects };

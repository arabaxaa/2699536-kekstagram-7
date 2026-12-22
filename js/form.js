import { initEffects, destroyEffects, resetEffects } from './effects.js';
import { sendData } from './api.js';

const MAX_HASHTAGS = 5;
const MIN_HASHTAG_LENGTH = 2;
const MAX_HASHTAG_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 140;
const HASHTAG_PATTERN = /^[a-zA-Zа-яА-Я0-9]+$/;

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const cancelButton = document.querySelector('.img-upload__cancel');
const body = document.body;

const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectsPreviews = uploadForm.querySelectorAll('.effects__preview');

const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');
const submitButton = uploadForm.querySelector('.img-upload__submit');

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

let hashtagsErrorMessage = '';

const getHashtagsError = (hashtags) => {
  if (hashtags.length > MAX_HASHTAGS) {
    return 'Нельзя указать больше пяти хэштегов';
  }

  const lowerCaseTags = [];

  for (const tag of hashtags) {
    if (tag[0] !== '#') {
      return 'Хэштег должен начинаться с символа #';
    }
    if (tag.length < MIN_HASHTAG_LENGTH || tag.length > MAX_HASHTAG_LENGTH) {
      return 'Длина хэштега должна быть от 2 до 20 символов';
    }
    const tagBody = tag.slice(1);
    if (!HASHTAG_PATTERN.test(tagBody)) {
      return 'Хэштег может содержать только буквы и цифры';
    }
    const lowerTag = tag.toLowerCase();
    if (lowerCaseTags.includes(lowerTag)) {
      return 'Хэштеги не должны повторяться';
    }
    lowerCaseTags.push(lowerTag);
  }

  return '';
};

const validateHashtags = (value) => {
  if (!value) {
    return true;
  }

  const hashtags = value.split(' ').filter((tag) => tag !== '');
  hashtagsErrorMessage = getHashtagsError(hashtags);

  return !hashtagsErrorMessage;
};

const getHashtagsErrorMessage = () => hashtagsErrorMessage;

const validateDescription = (value) => value.length <= MAX_DESCRIPTION_LENGTH;

pristine.addValidator(hashtagsInput, validateHashtags, getHashtagsErrorMessage);

pristine.addValidator(
  descriptionInput,
  validateDescription,
  `Комментарий не может быть длиннее ${MAX_DESCRIPTION_LENGTH} символов`
);

const openForm = () => {
  uploadOverlay.classList.remove('hidden');
  body.classList.add('modal-open');
  resetEffects();
  initEffects();

  const file = uploadInput.files[0];
  if (file) {
    const imageUrl = URL.createObjectURL(file);
    previewImage.src = imageUrl;

    effectsPreviews.forEach((preview) => {
      preview.style.backgroundImage = `url(${imageUrl})`;
    });
  }

  document.addEventListener('keydown', onEscapePress);
};

const closeForm = () => {
  uploadOverlay.classList.add('hidden');
  body.classList.remove('modal-open');
  destroyEffects();
  resetEffects();
  uploadForm.reset();
  uploadInput.value = '';
  pristine.reset();

  previewImage.src = 'img/upload-default-image.jpg';

  effectsPreviews.forEach((preview) => {
    preview.style.backgroundImage = '';
  });

  document.removeEventListener('keydown', onEscapePress);
};

function onEscapePress(evt) {
  if (evt.key === 'Escape') {
    const errorModal = document.querySelector('.error');
    if (errorModal) {
      return;
    }

    const hasErrors = uploadForm.querySelector('.pristine-error');

    if (uploadForm.contains(document.activeElement) && !hasErrors) {
      evt.stopPropagation();
      return;
    }

    evt.preventDefault();
    closeForm();
  }
}

uploadInput.addEventListener('change', () => {
  openForm();
});

cancelButton.addEventListener('click', () => {
  closeForm();
});

let currentModal = null;

const onModalEsc = (evt) => {
  if (evt.key === 'Escape') {
    closeModal();
  }
};

const onModalClick = (evt) => {
  if (currentModal && !evt.target.closest('.success__inner, .error__inner')) {
    closeModal();
  }
};

function closeModal() {
  if (currentModal) {
    currentModal.remove();
    currentModal = null;
  }
  document.removeEventListener('keydown', onModalEsc);
  document.removeEventListener('click', onModalClick);
}

const showModal = (selector) => {
  const template = document.querySelector(selector).content.cloneNode(true);
  const modalElement = template.firstElementChild;
  modalElement.style.position = 'fixed';
  modalElement.style.zIndex = '9999';
  modalElement.style.top = '0';
  modalElement.style.left = '0';
  modalElement.style.width = '100%';
  document.body.appendChild(modalElement);

  currentModal = modalElement;

  modalElement.querySelector('.success__button, .error__button')
    .addEventListener('click', closeModal);
  document.addEventListener('keydown', onModalEsc);
  document.addEventListener('click', onModalClick);
};

const onFormSubmit = (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  submitButton.disabled = true;
  const formData = new FormData(uploadForm);

  sendData(formData)
    .then(() => {
      closeForm();
      showModal('#success');
    })
    .catch(() => {
      showModal('#error');
    })
    .finally(() => {
      submitButton.disabled = false;
    });
};

uploadForm.addEventListener('submit', onFormSubmit);

export { uploadForm, pristine };

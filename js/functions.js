const checkStringLength = (string, maxLength) => string.length <= maxLength;

const isPalindrome = (string) => {
  const normalized = string.replaceAll(' ', '').toLowerCase();
  const characters = normalized.split('');
  const reversedCharacters = characters.reverse();
  const reversed = reversedCharacters.join('');

  return normalized === reversed;
};

const getMinutesFromTime = (time) => {
  const [hours, minutes] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
};

const checkMeeting = (startWorkDay, endWorkDay, startMeeting, duration) => {
  const startWorkMinutes = getMinutesFromTime(startWorkDay);
  const endWorkMinutes = getMinutesFromTime(endWorkDay);
  const startMeetingMinutes = getMinutesFromTime(startMeeting);
  const endMeetingMinutes = startMeetingMinutes + duration;

  return startMeetingMinutes >= startWorkMinutes && endMeetingMinutes <= endWorkMinutes;
};

export { checkStringLength, isPalindrome, checkMeeting };

export function capitalizeTurkish(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map(word => {
      if (!word) return word
      return word[0].toLocaleUpperCase('tr-TR') + word.slice(1)
    })
    .join(' ')
}

// "user name" → "User Name"
// "işaret" → "İşaret"  (i → İ doğru!)
export const validateImageUrl = (url: string | null | undefined): string => {
  if (
    !url ||
    typeof url !== 'string' ||
    url.trim() === '' ||
    url.includes('undefined') ||
    url.includes('null') ||
    url === 'null' ||
    url === 'undefined'
  ) {
    return '/placeholder-puppy.svg';
  }

  const cleanUrl = url.trim();

  if (cleanUrl === '' || cleanUrl === 'null' || cleanUrl === 'undefined') {
    return '/placeholder-puppy.svg';
  }

  return cleanUrl;
};

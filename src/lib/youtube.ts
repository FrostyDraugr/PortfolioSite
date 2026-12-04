const ID = /^[A-Za-z0-9_-]{11}$/;

function check(id: string): string {
  if (!ID.test(id)) throw new Error(`Not a YouTube video id: ${id}`);
  return id;
}

export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${check(id)}/hqdefault.jpg`;
}

export function youtubeEmbed(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${check(id)}?autoplay=1&rel=0`;
}

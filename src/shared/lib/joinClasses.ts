export const joinClasses = (...classes: (string | false | undefined)[]): string =>
  classes.filter((name): name is string => typeof name === 'string' && name.length > 0).join(' ');

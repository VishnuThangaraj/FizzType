export function getFunboxContainerClasses(funbox: string[]): string[] {
  const classes: string[] = [];
  if (funbox.includes("mirror")) classes.push("scale-x-[-1]");
  if (funbox.includes("upside_down")) classes.push("rotate-180");
  if (funbox.includes("crt")) classes.push("funbox-crt");
  if (funbox.includes("nausea")) classes.push("funbox-nausea");
  if (funbox.includes("earthquake")) classes.push("funbox-earthquake");
  return classes;
}

export function isWordHiddenByFunbox(
  wordIndex: number,
  activeWordIndex: number,
  isRunning: boolean,
  funbox: string[],
): boolean {
  if (!isRunning) return false;
  if (funbox.includes("memory")) {
    return true;
  }
  if (funbox.includes("read_ahead") && wordIndex === activeWordIndex) {
    return true;
  }
  return false;
}

export function isNoQuitActive(funbox: string[], isRunning: boolean): boolean {
  return isRunning && funbox.includes("no_quit");
}

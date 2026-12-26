const write = (props: Record<string, unknown>) =>
  Object.entries(props)
    .map(([name, value]) =>
      value === true
        ? ` ${name}`
        : ` ${name}=${typeof value === 'string' ? `"${value}"` : `{${value}}`}`
    )
    .join('');

/**
 * The code of a configurator whose `interactive` controls belong to `Scene`, in place of
 * `{{scene}}`, and the others to the layer, in place of `{{props}}`. A layer with a `show…`
 * control leaves the code when the control is off.
 */
export function sceneCode(code: string) {
  return (state: Record<string, unknown>) => {
    const entries = Object.entries(state);
    const pick = (test: (name: string) => boolean) =>
      write(Object.fromEntries(entries.filter(([name]) => test(name))));
    const hidden = entries
      .filter(([name]) => name.startsWith('show'))
      .map(([name]) => `<Scene.${name.slice('show'.length)} `);

    return code
      .split('\n')
      .filter((line) => !hidden.some((layer) => line.includes(layer)))
      .join('\n')
      .replace(
        '{{scene}}',
        pick((name) => name.startsWith('interactive'))
      )
      .replace(
        '{{props}}',
        pick((name) => !/^(interactive|show)/.test(name))
      );
  };
}

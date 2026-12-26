import { useEffect } from 'react';

// Exécute le JavaScript d'origine de la page et rebranche ses onclick / onsubmit
export default function useLegacy(script) {
  useEffect(() => {
    const code = script.replace(/document\.addEventListener\(\s*['"]DOMContentLoaded['"]\s*,/g, 'queueMicrotask(');
    new Function(`${code};
      for (const type of ['click', 'submit'])
        document.querySelectorAll('[data-on-' + type + ']').forEach((el) => {
          el['on' + type] = function (event) {
            if (type === 'submit') event.preventDefault();
            eval(el.getAttribute('data-on-' + type));
          };
        });
    `)();
  }, [script]);
}

import { useEffect, useRef } from 'react';
import { monteerToren, torenMarkup } from '../../../lib/models/toren-model';
import '../../../lib/models/modellen.css';
import styles from './Model.module.css';

/* Eén keer berekend: React mag de markup na het monteren nooit opnieuw zetten. */
const BEGIN = { __html: torenMarkup() };

export default function ParametrischeToren() {
  const plaats = useRef<HTMLDivElement>(null);
  useEffect(() => (plaats.current ? monteerToren(plaats.current) : undefined), []);

  return (
    <section className={styles.root} aria-label="De parametrische toren, om zelf te proberen">
      <p className={styles.label}>Model · probeer zelf</p>
      <div ref={plaats} className="mdl" dangerouslySetInnerHTML={BEGIN} />
    </section>
  );
}

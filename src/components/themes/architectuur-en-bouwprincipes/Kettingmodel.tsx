import { useEffect, useRef } from 'react';
import { kettingMarkup, monteerKetting } from '../../../lib/models/ketting-model';
import '../../../lib/models/modellen.css';
import styles from './Model.module.css';

/* Eén keer berekend: React mag de markup na het monteren nooit opnieuw zetten. */
const BEGIN = { __html: kettingMarkup() };

export default function Kettingmodel() {
  const plaats = useRef<HTMLDivElement>(null);
  useEffect(() => (plaats.current ? monteerKetting(plaats.current) : undefined), []);

  return (
    <section className={styles.root} aria-label="Het kettingmodel, om zelf te proberen">
      <p className={styles.label}>Model · probeer zelf</p>
      <div ref={plaats} className="mdl" dangerouslySetInnerHTML={BEGIN} />
    </section>
  );
}

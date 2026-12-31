/** A bar that fills up from run to run: somebody who is half tame, the trust of the Sphinx, or the Bramblelure. It moves from what there was to what there is. */

export default function Bar({ src, title, from, to, need, note = null }) {
  return (
    <div className={`rx-tamed ${to >= need ? 'is-full' : ''}`}>
      <img src={src} alt="" />
      <span><b>{title}</b><i style={{ '--from': `${(from / need) * 100}%`, '--to': `${(to / need) * 100}%` }}><u /></i><small>{note ?? `${to} of ${need}`}</small></span>
    </div>
  );
}

import { useT } from '@/i18n';

/** Wave from the first screen (#boot in index.html) stays until there is a page to show, so nothing goes blank in between. */
export const BootScreen = () => {
  const t = useT();
  return (
    <div id="boot" data-on="" role="status" aria-label={t.common.loading}>
      <img src="/brand/mascot/front.svg" width="84" height="90" alt="" />
    </div>
  );
};

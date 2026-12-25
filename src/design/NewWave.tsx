import { useId } from 'react';

const BODY = 'M 1364 287C1050.3 314.5 703.9 473.6 534.4 668C399.8 822.2 341.9 1027.1 377.8 1221.5C458.5 1657.5 962.1 1884.9 1339.5 1655.6C1632.2 1477.8 1736 1116.1 1577.1 827.6C1540.5 761.1 1503.2 718.4 1431.5 661C1376.2 616.7 1358.3 598 1344.9 570.5C1316.9 512.5 1345.6 438.7 1427.9 356.9C1452 332.9 1454.5 329.4 1454.5 317.5C1454.5 289.5 1430 281.2 1364 287';
const SHADE = 'M 1430.5 345.1C1357.9 369.7 1261.7 447.9 1232.5 505.8C1194.7 580.9 1232.1 627.6 1355 658.5C1410 672.3 1431 678.9 1453.9 689.7C1481.1 702.4 1477.5 697.8 1431.5 661C1376.3 616.9 1358.3 598 1344.9 570.5C1317.5 513.8 1344.5 441.6 1423.2 361.2C1441.3 342.9 1442 341.1 1430.5 345.1M1604 895.7C1603.4 897.8 1603 901.6 1603 904.1C1602.9 938.1 1583 1018 1560.5 1075C1388 1510.2 744.3 1678.5 436 1369C415.1 1348 414.4 1348.8 428 1378C585.3 1716.5 1020.9 1849.2 1339.5 1655.6C1559.2 1522.2 1677 1284.3 1645.9 1036.8C1637.8 972.2 1609.3 876.5 1604 895.7';
const SPARK = 'M 1566 389.8C1555.9 393.5 1551.8 397.3 1531 422.4C1517.5 438.6 1509 446.7 1489.7 462.3C1462.4 484.1 1460 503.5 1482.3 521.8C1503.7 539.3 1509.6 544.6 1521.3 556.3C1528.3 563.4 1537.8 573.8 1542.4 579.4C1567 609.2 1582.8 608.8 1608.8 577.7C1626.2 556.9 1637.3 545.5 1655.6 529.9C1691.1 499.5 1691.6 485.1 1658 459C1637.7 443.2 1627.1 433.1 1611.6 414.7C1590.8 390 1580.5 384.4 1566 389.8';

/**
 * The improved Wave: made with Higgsfield from the current pictures, then traced into three clean shapes,
 * without the shine, and with eyes that look at his spark.
 */
export const NewWave = ({ className, title, eyes = 'open' }: { className?: string; title?: string; eyes?: 'open' | 'proud' }) => {
  const id = useId();
  return (
    <svg className={className} viewBox="330 250 1390 1540" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <clipPath id={id}><path d={BODY} /></clipPath>
      <path fill="#1482ff" d={BODY} />
      <path fill="#0a48df" stroke="#0a48df" strokeWidth="6" d={SHADE} clipPath={`url(#${id})`} />
      <path className="spark" fill="#ffc02e" d={SPARK} />
      {eyes === 'open'
        ? <g className="eyes" fill="#fff"><rect x="840" y="850" width="150" height="270" rx="75" transform="rotate(-8 915 985)" /><rect x="1125" y="820" width="150" height="270" rx="75" transform="rotate(-8 1200 955)" /></g>
        : <g fill="none" stroke="#fff" strokeWidth="58" strokeLinecap="round"><path d="M812 1010q88-128 196-28" /><path d="M1112 972q92-124 192-24" /></g>}
    </svg>
  );
};

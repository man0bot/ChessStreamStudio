import {
  require_dayjs_min
} from "./lib.S27UXZ4S.js";
import {
  fontColor,
  fontFamily,
  gridColor,
  tooltipBgColor
} from "./lib.Z5D2CXNS.js";
import {
  Chart,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  TimeScale,
  index,
  plugin_tooltip
} from "./lib.SHTOLDQD.js";
import "./lib.LMQRBGYL.js";
import "./lib.GOD5GCFK.js";
import "./lib.NU3PEJZE.js";
import {
  memoize
} from "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import {
  __toESM
} from "./lib.KO2KTNGK.js";

// ../fide/src/fideRatingChart.ts
var import_dayjs = __toESM(require_dayjs_min(), 1);
function initModule(opts) {
  Chart.register(LineController, LinearScale, PointElement, LineElement, plugin_tooltip, index, TimeScale);
  Chart.defaults.font = fontFamily();
  const ratings = [...opts.standard, ...opts.rapid, ...opts.blitz].map(decodeElo);
  const minRating = Math.min(...ratings, 2e3);
  const maxRating = Math.max(...ratings, 2800);
  Object.entries(opts).forEach(([tc, points]) => {
    $(`.fide-player__rating__history--${tc}`).each(function() {
      renderRatingChart(this, points, minRating, maxRating, tc);
    });
  });
}
var decodeElo = (point) => point % 1e4;
var decodeRatingPoint = (point) => {
  const elo = decodeElo(point);
  const dateNum = Math.floor(point / 1e4);
  const year = Math.floor(dateNum / 100);
  const month = dateNum % 100;
  return [`${year}-${month.toString().padStart(2, "0")}`, elo];
};
var dateFormat = memoize(
  () => window.Intl && Intl.DateTimeFormat ? new Intl.DateTimeFormat(site.displayLocale, {
    month: "long",
    year: "numeric"
  }).format : (d) => d.toLocaleDateString()
);
var renderRatingChart = (canvas, data, minRating, maxRating, tc) => {
  const chartData = data.map(decodeRatingPoint).map(([date, elo]) => ({ x: (0, import_dayjs.default)(date).valueOf(), y: elo }));
  new Chart(canvas, {
    type: "line",
    data: {
      datasets: [
        {
          label: tc === "standard" ? i18n.site.classical : i18n.site[tc],
          data: chartData,
          borderColor: "hsl(37 74% 43%)",
          backgroundColor: "hsl(37 74% 43% / 0.5)",
          pointHoverBackgroundColor: tooltipBgColor,
          fill: true
        }
      ]
    },
    options: {
      animation: false,
      aspectRatio: 2,
      // also in CSS for FOUC
      scales: {
        x: {
          type: "time",
          display: false
        },
        y: {
          display: false,
          min: minRating,
          max: maxRating,
          ticks: {
            format: {
              useGrouping: false
            }
          }
        }
      },
      elements: {
        point: {
          radius: 0
        },
        line: {
          tension: 0,
          borderWidth: 1
        }
      },
      interaction: {
        mode: "index",
        intersect: false
      },
      parsing: false,
      normalized: true,
      plugins: {
        tooltip: {
          backgroundColor: tooltipBgColor,
          bodyColor: fontColor,
          titleColor: fontColor,
          borderColor: gridColor,
          borderWidth: 1,
          caretPadding: 5,
          rtl: document.dir === "rtl",
          callbacks: {
            title: (items) => dateFormat()((0, import_dayjs.default)(items[0].parsed.x).valueOf()),
            label: (context) => `${context.dataset.label}:\u2002${context.formattedValue}`
          }
        }
      }
    }
  });
};
export {
  initModule
};
//# sourceMappingURL=fideRatingChart.NFBUMEJJ.js.map

import {lanes} from './neighbourhoods.js'
import {gardenPoint,victoriaCentre} from './stone.js'
import {gate,grave} from './district.js'
export const places=[
  {name:'Park Street',at:[27.8,-27.2],look:[64,11],pitch:-.083,distance:3.48},
  {name:'Chowringhee crossing',at:[-163,-221],look:[-201,-245],pitch:.074},
  {name:'Asiatic Society',at:[-119,-180],look:[-108,-198],pitch:.005},
  {name:'Allen Park',at:[268,265],look:[258,277]},
  {name:'St. Xavier’s College',at:[441,389],look:gate,pitch:.045},
  {name:'South Park Street Cemetery',at:[833.5,632],look:grave,pitch:.065},
  {name:'Victoria Memorial',at:gardenPoint(0,-103),look:victoriaCentre,pitch:-.199,distance:5.2},
  {name:'Flurys',at:[69.3,21.4],look:[63,27],pitch:.028},
  {name:'Oxford Bookstore',at:[-29.9,-86.9],look:[-22,-93],pitch:.036},
  {name:'Trincas',at:[-54.6,-112.1],look:[-47,-119],pitch:.022},
  {name:'Park Street Metro',at:[-195,-188],look:[-189.24,-185.74],pitch:.071},
  {name:'Maidan Metro',at:[-361,413],look:[-366.63,413.17],pitch:.071},
  {name:'Peter Cat',at:[74.65,63.41],look:[66,61],pitch:.04},
  {name:'Bar-B-Q',at:[71.3,12.6],look:[78,6],pitch:.04},
  {name:'Memorial pond',at:gardenPoint(12,-125),look:gardenPoint(42,-125),pitch:.18},
  {name:'Maidan tram',at:[-865.8,72.9],look:[-869,73]},
  {name:'Park Street crossing',at:[-76,-123],look:[-85,-121],pitch:.025},
  {name:'After Hours · 24/7',at:[70.43,83.48],look:[62.87,82.02],pitch:.03},
  ...lanes
]

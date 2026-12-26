// Public forecast for one fixed city point. Cache the attempt as well as
// the result, so a failed response or quick reload cannot cause a retry loop.
export const weatherURL='https://api.open-meteo.com/v1/forecast?latitude=22.553&longitude=88.352&current=temperature_2m,precipitation,weather_code,wind_speed_10m,cloud_cover'
export const interval=900000
export const clear={cloud:.15,rain:0,mist:0,wind:4,name:'Clear'}
export function parseWeather(data){
  const {temperature_2m:t,precipitation:mm,weather_code:code,wind_speed_10m:wind,cloud_cover:c}=data.current||{}
  if(![t,mm,code,wind,c].every(Number.isFinite))throw Error('Missing conditions')
  const rain=mm>0||code>=51?Math.min(1,.34+mm*.46+(code>=95?.5:0)):0
  const mist=code===45||code===48?1:rain*.56
  const name=rain?'Rain':mist?'Fog':c>58?'Cloudy':'Clear'
  return {name:name+'  '+Math.round(t)+'°C',rain,cloud:Math.max(c/100,rain*.9),mist,wind}
}
export async function conditions(now,store,request=fetch){
  const key='park-weather-1'
  let cache
  try{cache=JSON.parse(store.getItem(key))}catch{}
  if(cache&&cache.t<=now&&now-cache.t<interval)return cache
  const entry={t:now,value:null}
  function save(){try{store.setItem(key,JSON.stringify(entry))}catch{}}
  save()
  try{
    const r=await request(weatherURL,{signal:AbortSignal.timeout(6500),credentials:'omit',referrerPolicy:'no-referrer'})
    if(r.ok)entry.value=parseWeather(await r.json())
  }catch{}
  save()
  return entry
}
export function daylight(hour){
  const altitude=Math.sin((hour-6)*Math.PI/12)
  const day=Math.min(1,Math.max(0,altitude*3.7+.33))
  const sunset=Math.max(0,1-Math.abs(altitude-.07)*3.3)
  return {altitude,day,sunset}
}

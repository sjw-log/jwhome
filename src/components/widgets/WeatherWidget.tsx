import { useCallback, useEffect, useState } from 'react'
import { Cloud, CloudRain, CloudSnow, MapPin, RefreshCw, Sun } from 'lucide-react'

interface WeatherWidgetProps {
  city: string
  onChangeCity: (city: string) => void
}

interface WeatherState {
  resolvedName: string
  temp: number
  tempMin: number
  tempMax: number
  code: number
}

const CITY_FALLBACK_COORDS: Record<string, { lat: number; lon: number; label: string }> = {
  서울: { lat: 37.5665, lon: 126.978, label: '서울' },
  부산: { lat: 35.1796, lon: 129.0756, label: '부산' },
  대구: { lat: 35.8714, lon: 128.6014, label: '대구' },
  인천: { lat: 37.4563, lon: 126.7052, label: '인천' },
  대전: { lat: 36.3504, lon: 127.3845, label: '대전' },
  광주: { lat: 35.1595, lon: 126.8526, label: '광주' },
  제주: { lat: 33.4996, lon: 126.5312, label: '제주' },
}

function describeWeather(code: number): { label: string; kind: 'sun' | 'cloud' | 'rain' | 'snow' } {
  if (code === 0) return { label: '맑음', kind: 'sun' }
  if (code <= 3) return { label: '구름 조금', kind: 'cloud' }
  if (code <= 48) return { label: '안개 / 흐림', kind: 'cloud' }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) {
    return { label: '비', kind: 'rain' }
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: '눈', kind: 'snow' }
  }
  return { label: '흐림', kind: 'cloud' }
}

export function WeatherWidget({ city, onChangeCity }: WeatherWidgetProps) {
  const [cityInput, setCityInput] = useState(city)
  const [editingCity, setEditingCity] = useState(false)
  const [weather, setWeather] = useState<WeatherState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchWeather = useCallback(async (targetCity: string) => {
    const trimmed = targetCity.trim() || '서울'
    setLoading(true)
    setError(null)
    try {
      let lat: number
      let lon: number
      let resolvedName = trimmed

      const preset = CITY_FALLBACK_COORDS[trimmed]
      if (preset) {
        lat = preset.lat
        lon = preset.lon
        resolvedName = preset.label
      } else {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            trimmed,
          )}&count=1&language=ko&format=json`,
        )
        if (!geoRes.ok) throw new Error('도시 위치를 찾을 수 없습니다.')
        const geoJson = (await geoRes.json()) as {
          results?: { latitude: number; longitude: number; name: string }[]
        }
        const first = geoJson.results?.[0]
        if (!first) throw new Error(`"${trimmed}" 지역을 찾지 못했습니다.`)
        lat = first.latitude
        lon = first.longitude
        resolvedName = first.name
      }

      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
      )
      if (!wxRes.ok) throw new Error('날씨 정보를 불러오지 못했습니다.')
      const wxJson = (await wxRes.json()) as {
        current?: { temperature_2m: number; weather_code: number }
        daily?: { temperature_2m_max: number[]; temperature_2m_min: number[] }
      }

      if (!wxJson.current) throw new Error('날씨 데이터가 비어 있습니다.')

      setWeather({
        resolvedName,
        temp: Math.round(wxJson.current.temperature_2m),
        tempMax: Math.round(wxJson.daily?.temperature_2m_max?.[0] ?? wxJson.current.temperature_2m),
        tempMin: Math.round(wxJson.daily?.temperature_2m_min?.[0] ?? wxJson.current.temperature_2m),
        code: wxJson.current.weather_code,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '날씨 조회에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      if (active) void fetchWeather(city)
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [city, fetchWeather])

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cityInput.trim()) return
    onChangeCity(cityInput.trim())
    setEditingCity(false)
  }

  const info = weather ? describeWeather(weather.code) : null

  return (
    <div className="flex flex-1 flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        {editingCity ? (
          <form onSubmit={handleSaveCity} className="flex flex-1 gap-1.5">
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="도시 (예: 서울, 부산)"
              className="w-full rounded-lg border px-2 py-1 text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              확인
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCityInput(city)
              setEditingCity(true)
            }}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition hover:opacity-80 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
            title="클릭하여 지역 변경"
          >
            <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span>{weather?.resolvedName ?? city}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void fetchWeather(city)}
          disabled={loading}
          title="날씨 새로고침"
          className="rounded-lg p-1.5 transition hover:opacity-80 cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error ? (
        <div
          className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border p-4 text-center"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        >
          <p className="text-xs" style={{ color: 'var(--warm)' }}>
            {error}
          </p>
          <button
            type="button"
            onClick={() => void fetchWeather(city)}
            className="rounded-lg px-3 py-1 text-[11px] font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            다시 시도
          </button>
        </div>
      ) : weather && info ? (
        <div
          className="flex flex-1 items-center justify-between rounded-xl border px-4 py-3"
          style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-soft)' }}
        >
          <div>
            <div className="text-3xl font-bold tracking-tight">{weather.temp}°C</div>
            <div className="mt-1 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {info.label} · 최저 {weather.tempMin}° / 최고 {weather.tempMax}°
            </div>
          </div>

          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {info.kind === 'sun' && <Sun className="h-6 w-6" style={{ color: 'var(--warm)' }} />}
            {info.kind === 'cloud' && <Cloud className="h-6 w-6" />}
            {info.kind === 'rain' && <CloudRain className="h-6 w-6" />}
            {info.kind === 'snow' && <CloudSnow className="h-6 w-6" />}
          </div>
        </div>
      ) : (
        <div
          className="flex flex-1 items-center justify-center rounded-xl border py-6 text-xs"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-soft)',
            color: 'var(--text-muted)',
          }}
        >
          날씨 정보를 불러오는 중...
        </div>
      )}
    </div>
  )
}

# API Integration Challenge - Questions

Please answer the following questions about your weather application implementation:

1. **API Implementation**: Describe your approach to integrating the weather API:

---

- Which API did you choose and why?

---

Note: providers are ranked in each category

Reviews (TrustPilot, G2, Reddit, Blogs)

1. weatherapi: 4 to 5 star rating, good reviews
2. openweathermap: 3 star rating, average reviews
3. visualcrossing: no reviews found

Cost for 10 million lookups p/m

1. weatherapi: $35 (Business plan includes 10M calls) ≈ $3.50 per million
2. visualcrossing: ~9.97M paid records ≈ $997
3. openweathermap: ~9.97M × $0.0015 ≈ $14,955

Limits

1. openweathermap: up to 100,000 calls/min and 3,000,000,000 calls/month on Expert plan
2. visualcrossing: Unlimited records per month but per-query of 25,000 records per query
3. weatherapi: 10,000,000 calls/month

Rate limiting mechanism

1. openweathermap: per-minute & per-month caps vary by plan, limit breaches may apply if you exceed limits, they state they’ll notify when you approach/exceed thresholds
2. weatherapi: hard monthly cap if you go over quota, data stops until monthly reset, but can upgrade mid-cycle
3. visualcrossing: no throttling on metered plan, and pay-as-you-go at $0.0001/record, 1,000 free records/day, metered plan never throttles

Data update frequency

1. openweathermap: every 10 minutes
2. weatherapi: every 15 mins
3. visualcrossing: hourly to 3–6-hourly (varies by location/model)

Data depth richness

1. openweathermap: 46+ years of history, Air Pollution, Solar Irradiance & Energy Prediction, Road Risk, Fire Weather, Weather Maps 2.0 (15+ layers), Global Precipitation (radar) maps, plus industry packs
2. visualcrossing: 50+ years of history, sub-hourly history, event flags (hail/tornado), degree days, soil temp/moisture, evapotranspiration, energy & agriculture elements, air quality, bulk & scheduler, OData, CSV downloads
3. weatherapi: History from 2010 onward, marine + tides, future weather (to 300–365 days), air quality, pollen, solar irradiance, evapotranspiration, wind

Support for map data

1. openweathermap: yes, via tile map API
2. weatherapi: no, need to build your own map
3. visualcrossing: no, need to build your own map

Documentation

1. weatherapi: Very good docs
2. openweathermap: Average docs
3. visualcrossing: Average docs (slighly less so)

SLAs

1. openweathermap: 99.9%
2. weatherapi: 99.9%
3. visualcrossing: (none defined)

Licensing

1. openweathermap: self-serve plans under open licenses
2. weatherapi: free plan requests a link-back; paid plans don’t indicate an attribution requirement
3. visualcrossing: attribution required on pay-as-you-go plan

Verdict:  
OpenWeatherMap, high rated provider with high update frequency (every 10 mins). It is the most expensive plan but as the requirement is to create an interactive weather map, OpenWeatherMap provides the best support for this function, as they provide a tile maps API.

---

- How did you structure your API service layer?

As there is no server (in this app example) there is no need for controllers within routes, so therefore all the API calls are directly defined in the WeatherAPI file. But I have separated the API methods as much as possible, for separations of concern (e.g. getCityMeta, getCityNameFromCoords). This way, the endpoints are highly reuseable and not combined in a larger endpoint fulfilling multiple tasks within.

---

- How did you handle error cases and rate limiting?

Error cases:  
a) I created a standard error response object in this format, for all API methods:

```ts
{
  success: false,
  error: {
    code: code,
    message: message
  }
}
```

b) after this standard response, there is a standard catch for all, like this:

```ts
{
    success: false,
    error: {
        code: 500,
        message: 'Unknown error'
    }
}
```

c) I created a Toast component to surface the error to the user where API returns success=false, the error message will display

Rate limiting:  
a) the global apiFetch method will catch rate limits, set a toast (for user message) and also set a Local Storage timer before more API calls are allowed  
b) responses are cached in local storage so less API calls are required for new data  
c) periodic refresh is every minute, so well within the fair usage policy

---

2. **User Experience**: Explain your key UX decisions:
   - How did you present the weather data effectively?

a) I implemented responsive body classes so that the App can pickup if a smaller device is being used  
b) I also rearranged the order of the widgets so that they flow down the page nicely

---

- How did you handle loading states and errors?

a) I created a Toast component to display issues like Loading & Errors to the user  
b) There is also some basic console logging for API service issues, to give the user more technical details

---

- What accessibility features did you implement?

Just some basic accessibility updates, like aria attributes etc.  
Admittedly this is a deeper area that I could spend a lot more time on, there is a lot of complexity here, especially as I am using the Leaflet map component, which requires more accessibility updates

---

3. **Technical Decisions**: What were your main technical considerations?

- How did you optimize API calls and performance?

a) made sure that the API call includes only what it needs, and exclude excess data (e.g. in the request parameters, limiting returned results)  
b) I also separated out the API methods making calls simpler where they only bring in other API methods as needed

---

- How did you handle state management?

By using the React useState, and also Local Storage. The state management was not very complex but if it was, I would consider Zustand.  
Another consideration I had was whether to use an events library, like Mitt. But again most of the state was required within the main App file, so not very complex.

---

- How did you ensure the application works well across different devices?

I tested it on different browsers (Chrome, Safari, Firefox). For other device testing on Local there is LocalTunnel.

---

4. **Challenges**: What was the most challenging aspect of this project and how did you overcome it?

The weather service API's, as there is a lot of cases to consider for fallbacks & failures etc. I think most of my time was spent in this area.

---

5. **Improvements**: If you had more time, what would be the top 2-3 improvements you would make to the application?

a) use Tailwind instead of styled-components  
b) add more accessibility updates: loading states, contrast, etc.  
c) add E2E tests for more rigorous testing

---

6. **Bonus Points**: Did you manage to complete any of the 4 bonus point areas?

Yes, I managed to implement 3 of the 4 bonus point areas:  
a) implement a "real-time" update feature that refreshes data periodically  
b) add unit tests for key functionality  
c) implement a PWA that works offline with cached data

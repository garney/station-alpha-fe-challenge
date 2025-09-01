# API Integration Challenge - Questions

Please answer the following questions about your weather application implementation:

1. **API Implementation**: Describe your approach to integrating the weather API:
-----------------------------------------------------
   - Which API did you choose and why?
-----------------------------------------------------
[providers ranked]

Reviews (TrustPilot, G2, Reddit, Blogs)
1) weatherapi: 4 to 5 star rating, good reviews
2) openweathermap: 3 star rating, average reviews
3) visualcrossing: no reviews found

Cost for 10 million lookups p/m
1) weatherapi: $35 (Business plan includes 10M calls) ≈ $3.50 per million
2) visualcrossing: ~9.97M paid records ≈ $997
3) openweathermap: ~9.97M × $0.0015 ≈ $14,955

Limits
1) openweathermap: up to 100,000 calls/min and 3,000,000,000 calls/month on Expert plan
2) visualcrossing: Unlimited records per month but per-query of 25,000 records per query
3) weatherapi: 10,000,000 calls/month

Rate limiting mechanism
1) openweathermap: per-minute & per-month caps vary by plan, limit breaches may apply if you exceed limits, they state they’ll notify when you approach/exceed thresholds
2) weatherapi: hard monthly cap if you go over quota, data stops until monthly reset, but can upgrade mid-cycle
3) visualcrossing: no throttling on metered plan, and pay-as-you-go at $0.0001/record, 1,000 free records/day, metered plan never throttles

Data update frequency
1) openweathermap: every 10 minutes
2) weatherapi: every 15 mins
3) visualcrossing: hourly to 3–6-hourly (varies by location/model)

Data depth richness
1) openweathermap: 46+ years of history, Air Pollution, Solar Irradiance & Energy Prediction, Road Risk, Fire Weather, Weather Maps 2.0 (15+ layers), Global Precipitation (radar) maps, plus industry packs
2) visualcrossing: 50+ years of history, sub-hourly history, event flags (hail/tornado), degree days, soil temp/moisture, evapotranspiration, energy & agriculture elements, air quality, bulk & scheduler, OData, CSV downloads
3) weatherapi: History from 2010 onward, marine + tides, future weather (to 300–365 days), air quality, pollen, solar irradiance, evapotranspiration, wind

Support for map data
1) openweathermap: yes, via tile map API
2) weatherapi: no, need to build your own map
3) visualcrossing: no, need to build your own map

Documentation
1) weatherapi: Very good docs
2) openweathermap: Average docs
3) visualcrossing: Average docs (slighly less so)

SLAs
1) openweathermap: 99.9%
2) weatherapi: 99.9%
3) visualcrossing: (none defined)

Licensing
1) openweathermap: self-serve plans under open licenses
2) weatherapi: free plan requests a link-back; paid plans don’t indicate an attribution requirement
3) visualcrossing: attribution required on pay-as-you-go plan

Verdict:
-OpenWeatherMap, high rated provider with high update frequency (every 10 mins). It is the most expensive plan but as the requirement is to create an interactive weather map, OpenWeatherMap provides the best support for this function, as they provide a tile maps API.
-----------------------------------------------------
   - How did you structure your API service layer?
   - How did you handle error cases and rate limiting?

2. **User Experience**: Explain your key UX decisions:
   - How did you present the weather data effectively?
   - How did you handle loading states and errors?
   - What accessibility features did you implement?

3. **Technical Decisions**: What were your main technical considerations?
-----------------------------------------------------
   - How did you optimize API calls and performance?
1) made sure that the API call includes only what it needs, and exclude excess data
2) 

-----------------------------------------------------
   - How did you handle state management?
   - How did you ensure the application works well across different devices?

4. **Challenges**: What was the most challenging aspect of this project and how did you overcome it?

5. **Improvements**: If you had more time, what would be the top 2-3 improvements you would make to the application? 
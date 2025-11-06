// Only run if on a listing detail page with map container
if (typeof mapToken !== 'undefined' && typeof listing !== 'undefined') {
    console.log('Map Token:', mapToken);
    console.log('Listing:', listing);
    console.log('Geometry:', listing.geometry);

    if (mapToken && listing.geometry && listing.geometry.coordinates && listing.geometry.coordinates.length > 0) {
        mapboxgl.accessToken = mapToken;

        const map = new mapboxgl.Map({
            container: 'map',
            style: 'mapbox://styles/mapbox/streets-v12',
            center: listing.geometry.coordinates,
            zoom: 12
        });

        // Add marker
        const marker = new mapboxgl.Marker({ color: '#fe424d' })
            .setLngLat(listing.geometry.coordinates)
            .setPopup(
                new mapboxgl.Popup({ offset: 25 })
                    .setHTML(
                        `<h6>${listing.title}</h6><p>${listing.location}</p>`
                    )
            )
            .addTo(map);

        // Add navigation controls
        map.addControl(new mapboxgl.NavigationControl());
        
        console.log('Map initialized successfully!');
    } else {
        console.log('Map cannot be displayed. Reason:');
        if (!mapToken) console.log('- No map token');
        if (!listing.geometry) console.log('- No geometry data');
        if (!listing.geometry?.coordinates) console.log('- No coordinates');
        
        // Show message instead of map
        const mapElement = document.getElementById('map');
        if (mapElement) {
            mapElement.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f0f0f0; border-radius: 10px;">
                    <div style="text-align: center; padding: 20px;">
                        <i class="fas fa-map-marked-alt" style="font-size: 48px; color: #ccc; margin-bottom: 15px;"></i>
                        <p style="color: #666; margin: 0;">Map not available for this listing</p>
                        <small style="color: #999;">Location: ${listing.location}, ${listing.country}</small>
                    </div>
                </div>
            `;
        }
    }
}


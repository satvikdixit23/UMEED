const map = L.map('map').setView([22.5, 80], 5);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let markers = [];

const colorMap = {
  green: '#2ecc71',
  blue: '#3498db',
  red: '#e74c3c'
};

function radiusForPopulation(pop) {
  const scaled = Math.sqrt(pop) * 15;
  return Math.min(Math.max(scaled, 3000), 30000);
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

function loadZones(hazardType) {
  let url = '/api/hazard/zones/';
  if (hazardType) {
    url += '?hazard=' + hazardType;
  }

  fetch(url)
    .then(response => response.json())
    .then(data => {
      clearMarkers();

      const severityOrder = { green: 0, blue: 1, red: 2 };
      data.sort((a, b) => severityOrder[a.zone_color] - severityOrder[b.zone_color]);

      data.forEach(region => {
        const marker = L.circle([region.latitude, region.longitude], {
          radius: radiusForPopulation(region.estimated_population),
          fillColor: colorMap[region.zone_color] || '#999',
          color: '#333',
          weight: 1,
          fillOpacity: 0.5
        });

        const popupContent = `
          <strong>${region.name}, ${region.state}</strong><br>
          Zone: ${region.zone_color.toUpperCase()}<br>
          Estimated population: ${region.estimated_population.toLocaleString()}<br>
          Priority score: ${region.priority_score.toLocaleString()}<br>
          <hr style="margin:6px 0;">
          Earthquake: ${region.earthquake_magnitude !== null ? region.earthquake_magnitude + ' magnitude' : 'No data'}<br>
          Wind: ${region.wind_speed !== null ? region.wind_speed + ' km/h' : 'No data'}<br>
          Rainfall: ${region.rainfall !== null ? region.rainfall + ' mm' : 'No data'}
        `;

        marker.bindPopup(popupContent);
        marker.addTo(map);
        markers.push(marker);
      });
    })
    .catch(err => {
      console.error('Failed to load zones:', err);
    });
}

loadZones('');

document.getElementById('hazardSelect').addEventListener('change', function () {
  loadZones(this.value);
});

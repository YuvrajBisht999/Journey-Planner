// 1. Graph Data Structures
const cityCoordinates = {
  Delhi: { lat: 28.6139, lng: 77.2090 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Agra: { lat: 27.1767, lng: 78.0081 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Dehradun: { lat: 30.3165, lng: 78.0322 },
  Mumbai: { lat: 19.0760, lng: 72.8777 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Guwahati: { lat: 26.1445, lng: 91.7362 },
  Ujjain: { lat: 23.1793, lng: 75.7849 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Amritsar: { lat: 31.6340, lng: 74.8723 }
};

const graph = {
  Delhi: { Jaipur: 270, Agra: 233, Dehradun: 250, Amritsar: 450 },
  Jaipur: { Delhi: 270, Agra: 240, Lucknow: 505, Ahmedabad: 660, Ujjain: 585 },
  Agra: { Delhi: 233, Jaipur: 240, Lucknow: 335 },
  Lucknow: { Jaipur: 505, Agra: 335, Kolkata: 990 },
  Dehradun: { Delhi: 250, Amritsar: 450 },
  Amritsar: { Delhi: 450, Dehradun: 450, Ujjain: 1070 },
  Ujjain: { Jaipur: 585, Amritsar: 1070, Mumbai: 655 },
  Ahmedabad: { Jaipur: 660, Mumbai: 530 },
  Mumbai: { Ahmedabad: 530, Ujjain: 655, Bangalore: 985 },
  Bangalore: { Mumbai: 985, Kolkata: 1870 },
  Kolkata: { Lucknow: 990, Bangalore: 1870, Guwahati: 980 },
  Guwahati: { Kolkata: 980 }
};

// 2. Destination Content & Famous Places
const famousPlaces = {
  Delhi: { description: "Red Fort, India Gate", images: ["images/redfort.jpg","images/delhi.jpg"] },
  Jaipur: { description: "Hawa Mahal,Jantar Mantar", images: ["images/Hawa Mahal.jpg","images/Jantar Mantar.jpg"] },
  Agra: { description: "Taj Mahal, Agra Fort", images: ["images/ag.jpg","images/agra fort.jpg"] },
  Lucknow: { description: "Bara Imambara,British Residency", images: ["images/bi.jpg","images/br.jpg"] },
  Mumbai: { description: "Gateway of India, Marine Drive", images: ["images/goi.jpg","images/mi.jpg"] },
  Bangalore: { description: " Bangalore Palace, Cubbon Park", images: ["images/bp.jpg","images/cp.jpg"] },
  Kolkata: { description: "Victoria Memorial, Howrah Bridge", images: ["images/vm.jpg","images/hb.jpg"] },
  Dehradun: { description: "Robber's Cave, Forest Research Institute", images: ["images/rc.jpg","images/fri.jpg"] },


  Ujjain: { description: "Mahakaleshwar Jyotirlinga, Kal Bhairav Temple, Ram Ghat", images: ["images/agra2.jpg"] },
  Amritsar: { description: "Golden Temple, Jallianwala Bagh, Wagah Border", images: ["images/agra_fort.jpg","images/delhi.jpg"] },
  Guwahati: { description: "Kamakhya Temple, Umananda Island, Assam State Museum", images: ["images/delhi2.jpg","images/delhi.jpg"] },
  Ahmedabad: { description: "Sabarmati Ashram, Adalaj Stepwell, Kankaria Lake", images: ["images/ag.jpg","images/delhi.jpg"] },
};

const transportModes = {
  car: { name: "Car", cost: 8, speed: 50, icon: "🚗" },
  bike: { name: "Bike", cost: 5, speed: 45, icon: "🏍️" },
  bus: { name: "Bus", cost: 2, speed: 40, icon: "🚌" },
  train: { name: "Train", cost: 1.5, speed: 60, icon: "🚆" }
};

// 3. Map Initialization
let map, routeLayer;

function initMap() {
  if (map) return;
  map = L.map('map').setView([20.5937, 78.9629], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

// 4. Dijkstra Algorithm Implementation
function dijkstra(graph, start, end) {
  const distances = {}, prev = {}, pq = new Set(Object.keys(graph));
  
  Object.keys(graph).forEach(node => { 
    distances[node] = Infinity; 
    prev[node] = null; 
  });
  distances[start] = 0;

  while (pq.size > 0) {
    let minNode = null;
    pq.forEach(node => { 
      if (minNode === null || distances[node] < distances[minNode]) minNode = node; 
    });

    if (distances[minNode] === Infinity || minNode === end) break;
    pq.delete(minNode);

    for (let neighbor in graph[minNode]) {
      let alt = distances[minNode] + graph[minNode][neighbor];
      if (alt < distances[neighbor]) { 
        distances[neighbor] = alt; 
        prev[neighbor] = minNode; 
      }
    }
  }

  let path = [], curr = end;
  while (curr) { 
    path.unshift(curr); 
    curr = prev[curr]; 
  }
  return distances[end] === Infinity ? null : { path, distance: distances[end] };
}

// 5. Main Execution Logic
function findShortestPath() {
  const src = document.getElementById('source').value;
  const dest = document.getElementById('destination').value;
  const mode = document.getElementById('transportMode').value;
  const resDiv = document.getElementById('result');
  const imgCont = document.getElementById('imageContainer');
  const sidebar = document.getElementById('sidebar');

  if (!src || !dest || src === dest) return alert("Select distinct locations");

  const result = dijkstra(graph, src, dest);
  if (!result) return resDiv.innerHTML = "No path found";

  const { path, distance } = result;
  const t = transportModes[mode];
  const timeHrs = distance / t.speed;

  // --- DETAILED OUTPUT CONSTRUCTION ---
  let outputHtml = `
    <h2>Shortest Path</h2>
    <p><strong>Route:</strong> ${path.join(' → ')}</p>
    <p><strong>Total Distance:</strong> ${distance} km</p><br>

    <h3>Travel Details (by ${t.icon} ${t.name})</h3>
    <p><strong>Estimated Cost:</strong> ₹${Math.round(distance * t.cost)}</p>
    <p><strong>Travel Time:</strong> ${Math.floor(timeHrs)}h ${Math.round((timeHrs % 1) * 60)}m</p><br>

    <h3>Famous Places Along the Route:</h3>
  `;

  // Loop through every city in the path array to add descriptions
  path.forEach(city => {
    outputHtml += `
      <div style="margin-bottom: 15px;">
        <h4 style="margin: 0; color: #16a085;">${city}</h4>
        <p style="margin: 5px 0;">${famousPlaces[city]?.description || "N/A"}</p>
      </div>
    `;
  });

  resDiv.innerHTML = outputHtml;

  // --- SIDEBAR IMAGE HANDLING ---
  imgCont.innerHTML = '';
  if (famousPlaces[dest]?.images) {
    famousPlaces[dest].images.forEach(imgSrc => {
      const img = document.createElement('img');
      img.src = imgSrc;
      // Fail-safe: if local image missing, try a placeholder to confirm logic works
      img.onerror = function() { 
        console.error("Image not found:", imgSrc);
        this.src = "https://via.placeholder.com/300?text=Image+Not+Found"; 
      }; 
      imgCont.appendChild(img);
    });
    sidebar.style.display = 'flex';
  }

  // --- MAP UPDATE ---
  routeLayer.clearLayers();
  const pts = path.map(c => [cityCoordinates[c].lat, cityCoordinates[c].lng]);
  L.polyline(pts, { color: '#3498db', weight: 5, opacity: 0.8 }).addTo(routeLayer);
  map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
}

// 6. Event Listeners
document.addEventListener('DOMContentLoaded', initMap);
document.getElementById('findRouteBtn').addEventListener('click', findShortestPath);
document.getElementById('toggleSidebarBtn').addEventListener('click', () => {
  const s = document.getElementById('sidebar');
  s.style.display = (s.style.display === 'flex') ? 'none' : 'flex';
});
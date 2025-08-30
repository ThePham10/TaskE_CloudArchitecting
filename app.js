var configCognito = { 
    UserPoolId: 'us-east-1_h0qwMaHcZ', 
    ClientId: '1prtqnt5km2t9a4oc03sm0q531' 
};

function storeToken(IDToken) {
    if (IDToken) {
        localStorage.setItem('IDToken', IDToken);
    }
}

function getTokenFromURL() {
    const hash = window.location.hash.substring(1);
    const result = hash.split('&').reduce(function (res, item) {
        const parts = item.split('=');
        res[parts[0]] = parts[1];
        return res;
    }, {});
    return result.id_token;
}

const URLToken = getTokenFromURL();

if (URLToken) {
    storeToken(URLToken);
}

const IDToken = localStorage.getItem('IDToken');

function parseJwt(token) {
    var base64Url = token.split('.')[1];
    var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    var jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
}

let userRole = null;
if (IDToken) {
    userRole = parseJwt(IDToken);
} else {
    console.log('No token found');
}

const userGroup = userRole && userRole['cognito:groups'] ? userRole['cognito:groups'][0] : null;

function navigateFunction() {
    const nav = document.getElementById('nav');
    nav.innerHTML = '<a href="/index.html">Home</a>';

    if (userGroup === 'Admin') {
        nav.innerHTML += '<a href="/dashboard.html">Dashboard</a>';
        nav.innerHTML += '<a href="/admin.html">Admin</a>';
    } else if (userGroup === 'Regular') {
        nav.innerHTML += '<a href="/dashboard.html">Dashboard</a>';
    } else {
        console.log('No valid user group found');
    }
}

if (IDToken && userGroup) {
    navigateFunction();
} else {
    console.log('No valid token or user group found');
}

if (userGroup === 'Regular' && window.location.pathname.includes('admin.html')) {
    alert('You do not have permission to access Admin page! Please return back!');
    window.location.href = '/dashboard.html';
}

if (userGroup === 'Public' && window.location.pathname.includes('admin.html')) {
    alert('You do not have permission to access Admin page! Please return back!');
    window.location.href = '/index.html';
}

if (userGroup === 'Public' && window.location.pathname.includes('dashboard.html')) {
    alert('You do not have permission to access Regular User page! Please return back!');
    window.location.href = '/index.html';
}

document.addEventListener('DOMContentLoaded', function () {
    const logoutBtn = document.getElementById('logOutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
            localStorage.removeItem('IDToken');
            window.location.href = '/index.html';
        });
    }
});
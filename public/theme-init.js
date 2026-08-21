(function () {
  try {
    var key = 'usly.theme'
    var cookieKey = 'usly_theme'
    var theme = localStorage.getItem(key) || ''
    if (!theme) {
      var match = document.cookie.match(new RegExp('(?:^|; )' + cookieKey + '=([^;]*)'))
      theme = match ? decodeURIComponent(match[1]) : ''
    }
    if (theme !== 'light' && theme !== 'dark') {
      theme = 'light'
    }
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.colorScheme = theme
  } catch (error) {
    document.documentElement.setAttribute('data-theme', 'light')
    document.documentElement.style.colorScheme = 'light'
  }
})()

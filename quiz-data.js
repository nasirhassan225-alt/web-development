/* Each question is linked to a lesson on the original Milestone 1 website.
   All questions are worth one point. Checkboxes use exact-match grading. */
const QUIZ_QUESTIONS = [
  {
    id: 'q1', type: 'text', topic: 'HTTP fundamentals',
    prompt: 'What does the abbreviation HTTP stand for?',
    accepted: ['hypertext transfer protocol', 'hyper text transfer protocol'],
    answer: 'Hypertext Transfer Protocol',
    explanation: 'HTTP is the application-level protocol used to exchange web resources.',
    lesson: 'index.html', lessonLabel: 'Review the introduction'
  },
  {
    id: 'q2', type: 'text', topic: 'Status codes',
    prompt: 'Enter the three-digit HTTP status code for Not Found.',
    accepted: ['404', '404 not found'], answer: '404 Not Found',
    explanation: '404 indicates that the server did not find a current representation of the target resource, or is unwilling to disclose one.',
    lesson: 'how-http-works.html#status-codes', lessonLabel: 'Review status codes'
  },
  {
    id: 'q3', type: 'radio', topic: 'HTTP methods',
    prompt: 'Which HTTP method asks to retrieve a representation of a resource?',
    options: [['get', 'GET'], ['post', 'POST'], ['delete', 'DELETE'], ['patch', 'PATCH']],
    correct: ['get'], answer: 'GET',
    explanation: 'GET requests a representation. POST submits data for processing, while PATCH and DELETE request changes.',
    lesson: 'how-http-works.html#http-methods', lessonLabel: 'Review HTTP methods'
  },
  {
    id: 'q4', type: 'radio', topic: 'HTTPS and security',
    prompt: 'Which security protocol protects HTTPS communication?',
    options: [['dns', 'DNS'], ['ftp', 'FTP'], ['tls', 'TLS'], ['arp', 'ARP']],
    correct: ['tls'], answer: 'TLS',
    explanation: 'TLS provides encryption, integrity protection, and server authentication for HTTPS.',
    lesson: 'modern-http.html', lessonLabel: 'Review HTTPS'
  },
  {
    id: 'q5', type: 'radio', topic: 'HTTP evolution',
    prompt: 'Which feature lets HTTP/2 interleave multiple exchanges over one TCP connection?',
    options: [['multiplexing', 'Multiplexing'], ['new-connection', 'A new connection for every file'], ['no-headers', 'Removing all headers'], ['udp', 'Replacing TCP with plain UDP']],
    correct: ['multiplexing'], answer: 'Multiplexing',
    explanation: 'HTTP/2 uses streams and binary frames to interleave exchanges. TCP packet loss can still delay all streams on that connection.',
    lesson: 'modern-http.html', lessonLabel: 'Review HTTP/2'
  },
  {
    id: 'q6', type: 'checkbox', topic: 'Safe methods',
    prompt: 'Which of these methods are defined as safe by HTTP semantics? Select all that apply.',
    options: [['get', 'GET'], ['head', 'HEAD'], ['post', 'POST'], ['options', 'OPTIONS'], ['delete', 'DELETE']],
    correct: ['get', 'head', 'options'], answer: 'GET, HEAD, and OPTIONS',
    explanation: 'A safe method does not request a state change. Among these choices, GET, HEAD, and OPTIONS are safe. Select all three and no others for the point.',
    lesson: 'how-http-works.html#safe-methods', lessonLabel: 'Review safe methods'
  },
  {
    id: 'q7', type: 'radio', topic: 'HTTP/3',
    prompt: 'Which transport protocol directly carries HTTP/3?',
    options: [['tcp', 'TCP'], ['quic', 'QUIC'], ['icmp', 'ICMP'], ['smtp', 'SMTP']],
    correct: ['quic'], answer: 'QUIC',
    explanation: 'HTTP/3 runs over QUIC. QUIC uses UDP while providing reliable streams, congestion control, and integrated TLS.',
    lesson: 'modern-http.html', lessonLabel: 'Review HTTP/3 and QUIC'
  },
  {
    id: 'q8', type: 'radio', topic: 'Caching',
    prompt: 'Which HTTP header supplies directives for caching?',
    options: [['content-type', 'Content-Type'], ['user-agent', 'User-Agent'], ['cache-control', 'Cache-Control'], ['accept-language', 'Accept-Language']],
    correct: ['cache-control'], answer: 'Cache-Control',
    explanation: 'Cache-Control supplies caching directives. For example, max-age defines how long a response can remain fresh.',
    lesson: 'concepts.html#caching', lessonLabel: 'Review caching'
  },
  {
    id: 'q9', type: 'radio', topic: 'Troubleshooting',
    prompt: 'Which status code family indicates a server error?',
    options: [['2xx', '2xx'], ['3xx', '3xx'], ['4xx', '4xx'], ['5xx', '5xx']],
    correct: ['5xx'], answer: '5xx',
    explanation: '5xx codes indicate server errors; 500 Internal Server Error is one example.',
    lesson: 'how-http-works.html#status-codes', lessonLabel: 'Review status code families'
  },
  {
    id: 'q10', type: 'radio', topic: 'Statelessness',
    prompt: 'What does it mean that HTTP is stateless?',
    options: [
      ['never-store', 'Websites cannot store account or session information.'],
      ['one-request', 'A browser can send only one request per visit.'],
      ['independent', 'Each request can be understood independently; applications can add session state.'],
      ['no-response', 'The server does not send a response.']
    ],
    correct: ['independent'], answer: 'Each request can be understood independently; applications can add session state.',
    explanation: 'Cookies, session identifiers, and server-side storage can provide continuity without changing HTTP into a stateful protocol.',
    lesson: 'how-http-works.html#statelessness', lessonLabel: 'Review statelessness'
  }
];

        // Helper function to parse PHP links to direct .m3u8 URLs for video tag loading
        function parseToDirectStreamUrl(urlStr) {
            if (!urlStr || typeof urlStr !== 'string') return urlStr;
            let playbackUrl = urlStr.trim();
            try {
                const urlObj = new URL(playbackUrl);
                const idParam = urlObj.searchParams.get("id");
                if (idParam) {
                    let folder = idParam.replace(/[0-9]/g, '');
                    if (idParam.includes("mmnew")) folder = "mmnew";
                    else if (idParam.includes("mmold")) folder = "mmold";
                    else if (idParam.includes("mmsolo")) folder = "mmsolo";
                    else if (idParam.includes("mmasia")) folder = "mmasia";
                    else if (idParam.includes("khoe")) folder = "khoe";
                    else if (idParam.includes("aoe")) folder = "aoe";
                    else if (idParam.includes("zoo")) folder = "zoo";
                    else if (idParam.includes("anty")) folder = "anty";
                    else if (idParam.includes("bigo")) folder = "bigo";

                    playbackUrl = `https://${urlObj.hostname}/${folder}/${idParam}/${idParam}.m3u8`;
                }
            } catch (e) {}
            return playbackUrl;
        }

        // API Endpoint Decoders / Base64 Helpers
        const decodeApiEndpoint = (encodedStr) => {
            try {
                return atob(encodedStr);
            } catch (e) {
                console.error("Base64 decoding failed:", e);
                return "";
            }
        };

        // Base64 Encoded API Links
        const categoryConfigs = {
            "B-MYANMAR": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1NWUFOTUFSLnBocA==", icon: "fa-film" },
            "B-CHINA": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1DSElOQS5waHA=", icon: "fa-dragon" },
            "B-SHORT1": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1TSE9SVC5waHA=", icon: "fa-bolt" },
            "B-LONG": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1MT05HLnBocA==", icon: "fa-video" },
            "B-BOY": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1CQUJZQk9ZLnBocA==", icon: "fa-user-ninja" },
            "B-SOLO": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1TT0xPLnBocA==", icon: "fa-user" },
            "B-SHORT2": { type: "api", url: "aHR0cHM6Ly92aWRlby5qb2VsYXkudXMvVC1TSE9SVFRXTy5waHA=", icon: "fa-play-circle" },
            
            "MYANMAR HM": {
                type: "generated", icon: "fa-crown",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9tbS5qb2VtbS51cy9tbW5ldy5waHA=");
                    const addRange = (prefix, max) => { for(let i=1; i<=max; i++) links.push(`${baseUrl}?id=${prefix}${i}`); };
                    addRange("26mmnew", 133); addRange("25mmnew", 121); addRange("24mmnew", 170);
                    addRange("23mmnew", 36); addRange("22mmnew", 189); addRange("21mmnew", 79);
                    addRange("20mmnew", 59); addRange("9mmnew", 48); addRange("8mmnew", 40);
                    addRange("7mmnew", 153); addRange("6mmnew", 68); addRange("5mmnew", 105);
                    addRange("4mmnew", 67); addRange("3mmnew", 73); addRange("2mmnew", 112);
                    addRange("1mmnew", 114);
                    for(let i=2; i<=1308; i++) links.push(`${baseUrl}?id=mmnew${i}`);
                    return links;
                }
            },
            "MYANMAR OLD": {
                type: "generated", icon: "fa-clock-rotate-left",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9tbW9sZC5waHA=");
                    for(let i=1; i<=2674; i++) links.push(`${baseUrl}?id=mmold${i}`);
                    for(let i=1; i<=3914; i++) links.push(`${baseUrl}?id=123mmold${i}`);
                    return links;
                }
            },
            "MYANMAR SOLO": {
                type: "generated", icon: "fa-star",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9tbS5qb2VtbS51cy9tbXNvbG8ucGhw");
                    const add = (prefix, count) => { for(let i=1; i<=count; i++) links.push(`${baseUrl}?id=${prefix}${i}`); };
                    add("10mmsolo", 49); add("9mmsolo", 34); add("8mmsolo", 79); add("7mmsolo", 83);
                    add("6mmsolo", 32); add("5mmsolo", 47); add("2mmsolo", 83); add("1mmsolo", 99);
                    for(let i=1; i<=1861; i++) links.push(`${baseUrl}?id=mmsolo${i}`);
                    return links;
                }
            },
            "ASIA SOLO": {
                type: "generated", icon: "fa-earth-asia",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9tbWFzaWEucGhw");
                    for(let i=1; i<=10; i++) links.push(`${baseUrl}?id=asiasolo${i}`);
                    for(let i=1; i<=1770; i++) links.push(`${baseUrl}?id=mmasia${i}`);
                    return links;
                }
            },
            "MYA MYA": {
                type: "generated", icon: "fa-gem",
                generator: () => {
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9teWFteWEucGhw");
                    const links = [
                        `${baseUrl}?id=001mya1`, `${baseUrl}?id=001mya2`,
                        `${baseUrl}?id=001mya3`, `${baseUrl}?id=4mmnew43`,
                        `${baseUrl}?id=myamya1000`
                    ];
                    for(let i=1; i<=147; i++) links.push(`${baseUrl}?id=myamya${i}`);
                    return links;
                }
            },
            "MYANMAR STORY": {
                type: "generated", icon: "fa-book-open",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9zdG9yeS5waHA=");
                    const loop = (p, n) => { for(let i=1; i<=n; i++) links.push(`${baseUrl}?id=${p}${i}`); };
                    loop("003long", 4); loop("002long", 4); loop("001long", 4); loop("sarhtar", 7);
                    loop("000long", 10); loop("2story", 2); loop("1mmstory", 8); loop("thungagin", 4);
                    loop("othermayar", 3); loop("hunter", 2); loop("yamarkpin", 2);
                    
                    const singles = [
                        "mmgt1", "allmintamee", "athae", "father2", "123achitkot1", "123firstmg", "123freekone",
                        "123hotel", "123hoteldate", "123khing", "123loenee", "123loveold", "123madain",
                        "123mingalar", "123yadanar", "123yangon"
                    ];
                    singles.forEach(s => links.push(`${baseUrl}?id=${s}`));

                    loop("123akon", 5); loop("123chitchin", 2); loop("123freefar", 3); loop("123friend", 2);
                    loop("123karmamake", 4); loop("123mamagyi", 3); loop("123threenarnyi", 2); loop("123tomalay", 2);
                    loop("123waisar", 4); loop("123year", 4);
                    
                    for(let i=1; i<=2; i++) links.push(`${baseUrl}?id=marmarwai${i}`);
                    for(let i=4; i<=6; i++) links.push(`${baseUrl}?id=marmarwai${i}`);
                    loop("12story", 103);
                    return links;
                }
            },
            "MYANMAR CAM": {
                type: "generated", icon: "fa-video",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9tbS5qb2VtbS51cy9raG9lLnBocA==");
                    for(let i=1; i<=12; i++) links.push(`${baseUrl}?id=10khoe${i}`);
                    links.push(`${baseUrl}?id=123rgyi`);
                    for(let i=1; i<=9; i++) links.push(`${baseUrl}?id=8khoe${i}`);
                    links.push(`${baseUrl}?id=7khoe`);
                    for(let i=1; i<=8; i++) links.push(`${baseUrl}?id=5khoe${i}`);
                    for(let i=1; i<=16; i++) links.push(`${baseUrl}?id=4khoe${i}`);
                    for(let i=1; i<=3; i++) links.push(`${baseUrl}?id=3khoe${i}`);
                    for(let i=1; i<=29; i++) links.push(`${baseUrl}?id=2khoe${i}`);
                    links.push(`${baseUrl}?id=1khoe15`);
                    for(let i=2; i<=14; i++) links.push(`${baseUrl}?id=1khoe${i}`);
                    links.push(`${baseUrl}?id=1khoe1`);
                    for(let i=1; i<=868; i++) links.push(`${baseUrl}?id=khoe${i}`);
                    return links;
                }
            },
            "MYANMAR OAE": {
                type: "generated", icon: "fa-film",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9hb2UucGhw");
                    for(let i=1; i<=1207; i++) links.push(`${baseUrl}?id=123aoe${i}`);
                    return links;
                }
            },
            "ANI": {
                type: "generated", icon: "fa-paw",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy96b28ucGhw");
                    for(let i=1; i<=200; i++) links.push(`${baseUrl}?id=1zoo${i}`);
                    for(let i=1; i<=182; i++) links.push(`${baseUrl}?id=123zoo${i}`);
                    return links;
                }
            },
            "PARKIN": {
                type: "generated", icon: "fa-tree",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9wYXJraW4ucGhw");
                    for(let i=1; i<=27; i++) links.push(`${baseUrl}?id=parkin${i}`);
                    return links;
                }
            },
            "MYANMAR WATER": {
                type: "generated", icon: "fa-droplet",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy93YXRlci5waHA=");
                    for(let i=1; i<=426; i++) links.push(`${baseUrl}?id=water${i}`);
                    return links;
                }
            },
            "MYANMAR AUNTY": {
                type: "generated", icon: "fa-heart",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy9hbnR5LnBocA==");
                    for(let i=1; i<=17; i++) links.push(`${baseUrl}?id=4anty${i}`);
                    for(let i=1; i<=19; i++) links.push(`${baseUrl}?id=2anty${i}`);
                    for(let i=1; i<=42; i++) links.push(`${baseUrl}?id=1anty${i}`);
                    for(let i=1; i<=554; i++) links.push(`${baseUrl}?id=123anty${i}`);
                    return links;
                }
            },
            "THINZAR WINT KYAW": {
                type: "generated", icon: "fa-wand-magic-sparkles",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy90aGluemFyLnBocA==");
                    for(let i=1; i<=46; i++) links.push(`${baseUrl}?id=thinzar${i}`);
                    return links;
                }
            },
            "MYANMAR HC": {
                type: "generated", icon: "fa-graduation-cap",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9tbS5qb2VtbS51cy9jbGFzcy5waHA=");
                    for(let i=1; i<=15; i++) links.push(`${baseUrl}?id=5class${i}`);
                    for(let i=1; i<=20; i++) links.push(`${baseUrl}?id=4class${i}`);
                    for(let i=1; i<=19; i++) links.push(`${baseUrl}?id=3class${i}`);
                    for(let i=1; i<=59; i++) links.push(`${baseUrl}?id=2class${i}`);
                    for(let i=1; i<=25; i++) links.push(`${baseUrl}?id=1class${i}`);
                    for(let i=1; i<=170; i++) links.push(`${baseUrl}?id=123class${i}`);
                    return links;
                }
            },
            "MYANMAR BIGO": {
                type: "generated", icon: "fa-video",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9tbS5qb2VtbS51cy9iaWdvLnBocA==");
                    for(let i=1; i<=148; i++) links.push(`${baseUrl}?id=19bigo${i}`);
                    for(let i=1; i<=97; i++) links.push(`${baseUrl}?id=18bigo${i}`);
                    for(let i=1; i<=104; i++) links.push(`${baseUrl}?id=17bigo${i}`);
                    for(let i=1; i<=197; i++) links.push(`${baseUrl}?id=6bigo${i}`);
                    for(let i=1; i<=58; i++) links.push(`${baseUrl}?id=5bigo${i}`);
                    for(let i=1; i<=119; i++) links.push(`${baseUrl}?id=4bigo${i}`);
                    for(let i=1; i<=82; i++) links.push(`${baseUrl}?id=3bigo${i}`);
                    for(let i=1; i<=174; i++) links.push(`${baseUrl}?id=2bigo${i}`);
                    for(let i=1; i<=29; i++) links.push(`${baseUrl}?id=1bigo${i}`);
                    for(let i=1; i<=860; i++) links.push(`${baseUrl}?id=bigo${i}`);
                    return links;
                }
            },
            "THAZIN OO": {
                type: "generated", icon: "fa-fire",
                generator: () => {
                    const links = [];
                    const baseUrl = decodeApiEndpoint("aHR0cHM6Ly9qb2VtbS51cy90aGluemFyLnBocA==");
                    for(let i=1; i<=60; i++) links.push(`${baseUrl}?id=thazinoo${i}`);
                    return links;
                }
            },
            "GENERAL": { 
                type: "json_api", 
                url: "aHR0cHM6Ly9tb2VuYXRtaW4udWsvdmlkZW9zLmpzb24=", 
                icon: "fa-globe" 
            }
        };

        // Internal State Storage
        let internalVideoStore = []; 
        let filteredVideoStore = [];
        let currentPage = 1;

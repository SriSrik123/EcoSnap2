import { Leaf, Linkedin, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import NevenPhoto from "@assets/Neven_1762627621646.jpg";
import SohamPhoto from "@assets/Soham_1762627621647.jpeg";
import SriPhoto from "@assets/Sri_1762627621648.jpeg";

const teamMembers = [
  {
    name: "Srinarayan Srikanth",
    role: "Full-Stack Developer",
    photo: SriPhoto,
    linkedin: "https://www.linkedin.com/in/srinarayansrikanth/",
    bio: "Full-stack developer currently on Co-op at Comcast, with a passion for scalable backend systems, cloud architecture, and impactful tech for sustainability.",
  },
  {
    name: "Neven Zurcher",
    role: "Financial Expert",
    photo: NevenPhoto,
    linkedin: "https://www.linkedin.com/in/nevenzurcher/",
    bio: "Financial expert who researched financial efforts to improve sustainability, exploring how data-driven insights and economic initiatives can help align environmental responsibility with long-term growth.",
  },
  {
    name: "Soham Deshmukh",
    role: "Data Analytics Expert",
    photo: SohamPhoto,
    linkedin: "https://www.linkedin.com/in/soham-deshmukh-1a9415284/",
    bio: "Data analytics expert interested in leveraging machine learning and computer vision to uncover environmental insights from user-generated images.",
  },
];

// Research data based on PDF
const globalCO2Data = [
  { year: 1960, emissions: 10, type: "actual" },
  { year: 1970, emissions: 15, type: "actual" },
  { year: 1980, emissions: 19, type: "actual" },
  { year: 1990, emissions: 22, type: "actual" },
  { year: 2000, emissions: 25, type: "actual" },
  { year: 2005, emissions: 28, type: "actual" },
  { year: 2010, emissions: 31, type: "actual" },
  { year: 2015, emissions: 34, type: "actual" },
  { year: 2020, emissions: 36, type: "actual" },
  { year: 2025, emissions: 39, type: "actual" },
  { year: 2030, emissions: 42, type: "predicted" },
  { year: 2035, emissions: 45, type: "predicted" },
  { year: 2045, emissions: 52, type: "predicted" },
];

const dataCenterData = [
  { year: 2000, consumption: 70, type: "actual" },
  { year: 2004, consumption: 100, type: "actual" },
  { year: 2008, consumption: 140, type: "actual" },
  { year: 2012, consumption: 180, type: "actual" },
  { year: 2016, consumption: 220, type: "actual" },
  { year: 2018, consumption: 260, type: "actual" },
  { year: 2020, consumption: 290, type: "actual" },
  { year: 2022, consumption: 310, type: "actual" },
  { year: 2024, consumption: 330, type: "actual" },
  { year: 2029, consumption: 420, type: "predicted" },
  { year: 2034, consumption: 550, type: "predicted" },
  { year: 2044, consumption: 850, type: "predicted" },
];

const industrialEmissionsData = [
  { sector: "Electricity & Heat", current: 15000, in5years: 16500, in10years: 18000, in20years: 22000 },
  { sector: "Agriculture", current: 5000, in5years: 5500, in10years: 6200, in20years: 7800 },
  { sector: "Steel & Cement", current: 4000, in5years: 4400, in10years: 4900, in20years: 6200 },
  { sector: "Transportation", current: 3500, in5years: 3200, in10years: 2800, in20years: 2000 },
  { sector: "Aviation", current: 900, in5years: 1100, in10years: 1350, in20years: 1900 },
  { sector: "Shipping", current: 850, in5years: 950, in10years: 1100, in20years: 1500 },
  { sector: "ICT", current: 800, in5years: 1200, in10years: 1800, in20years: 3500 },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Leaf className="w-8 h-8 text-green-600" />
            <h1 className="text-4xl font-bold text-foreground" data-testid="heading-about">
              About EcoSnap
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="text-tagline">
            At EcoSnap, we believe that awareness is the first step toward action.
          </p>
        </div>

        {/* Mission Statement */}
        <Card className="p-6 md:p-8 space-y-4">
          <h2 className="text-2xl font-semibold text-foreground" data-testid="heading-mission">
            Our Mission
          </h2>
          <p className="text-foreground/90 leading-relaxed" data-testid="text-mission-1">
            Our platform empowers people to capture, analyze, and map environmental issues — from
            littered streets to polluted waterways — turning everyday observations into real
            environmental data.
          </p>
          <p className="text-foreground/90 leading-relaxed" data-testid="text-mission-2">
            By combining AI-powered image analysis and location tagging, EcoSnap helps communities
            visualize pollution hotspots, track improvements, and spark conversations that lead to
            cleaner, healthier cities.
          </p>
          <div className="pt-4 border-t">
            <p className="text-lg font-medium text-green-600" data-testid="text-mission-motto">
              Turn awareness into impact — one photo at a time.
            </p>
          </div>
        </Card>

        {/* Tabs for Team and Research */}
        <Tabs defaultValue="team" className="w-full" data-testid="tabs-about">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="team" data-testid="tab-team">
              Team
            </TabsTrigger>
            <TabsTrigger value="research" data-testid="tab-research">
              Research
            </TabsTrigger>
          </TabsList>

          {/* Team Tab */}
          <TabsContent value="team" className="space-y-8 mt-8">
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-foreground" data-testid="heading-team">
                  Meet the Team
                </h2>
                <p className="text-muted-foreground max-w-3xl mx-auto" data-testid="text-team-intro">
                  Driven by a shared passion for environmental awareness and sustainability, our team
                  is committed to using technology to make a tangible difference in the world around
                  us. We're a group of Computer Science sophomores from Drexel University who came
                  together to design EcoSnap — a platform that empowers communities to take action
                  through data, collaboration, and innovation.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {teamMembers.map((member) => (
                  <Card
                    key={member.name}
                    className="p-6 space-y-4 hover-elevate"
                    data-testid={`card-team-${member.name.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <div className="flex flex-col items-center space-y-3">
                      <Avatar className="w-32 h-32">
                        <AvatarImage src={member.photo} alt={member.name} />
                        <AvatarFallback>
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-center">
                        <h3
                          className="text-xl font-semibold text-foreground"
                          data-testid={`text-name-${member.name.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {member.name}
                        </h3>
                        <p
                          className="text-sm text-green-600 font-medium"
                          data-testid={`text-role-${member.name.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <p
                      className="text-sm text-muted-foreground leading-relaxed"
                      data-testid={`text-bio-${member.name.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {member.bio}
                    </p>
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
                      data-testid={`link-linkedin-${member.name.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <Linkedin className="w-4 h-4" />
                      LinkedIn
                    </a>
                  </Card>
                ))}
              </div>
            </div>

            {/* Vision Section */}
            <Card className="p-6 md:p-8 space-y-4 bg-green-50/40 dark:bg-green-950/20">
              <h2 className="text-2xl font-semibold text-foreground" data-testid="heading-vision">
                Our Vision
              </h2>
              <p className="text-foreground/90 leading-relaxed" data-testid="text-vision-1">
                From Philadelphia to cities around the world, we see the same challenges — litter,
                air pollution, water contamination — but also the same potential for community-driven
                change.
              </p>
              <p
                className="text-lg font-medium text-green-600 flex items-center justify-center gap-2"
                data-testid="text-vision-motto"
              >
                <Globe className="w-5 h-5" />
                EcoSnap bridges people, data, and awareness to build a more sustainable future
                together.
              </p>
            </Card>
          </TabsContent>

          {/* Research Tab */}
          <TabsContent value="research" className="space-y-8 mt-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-foreground" data-testid="heading-research">
                Environmental Impacts of Global Technological Expansion
              </h2>
              <p className="text-muted-foreground" data-testid="text-research-subtitle">
                Research Analysis - 2025
              </p>
            </div>

            {/* Chart 1: Global CO2 Emissions */}
            <Card className="p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-2xl font-semibold text-foreground mb-2" data-testid="heading-chart-co2">
                  1. Global CO2 Emissions (With Projections)
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-chart-co2-desc">
                  Global CO2 emissions have risen dramatically over the past six decades. The increase
                  reflects industrial expansion, fossil-fuel dependence, population growth, and
                  widespread adoption of digital technologies. The curve shows emissions nearly
                  quadrupling from 10 to almost 40 gigatons per year. <span className="font-semibold text-orange-600">Projections indicate emissions could reach 42 gigatons by 2030, 45 by 2035, and 52 by 2045 if current trends continue.</span>
                </p>
              </div>
              <div className="h-80 w-full" data-testid="chart-co2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" type="number" domain={[1960, 2045]} />
                    <YAxis label={{ value: "CO2 (Gigatons/year)", angle: -90, position: "insideLeft" }} />
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        `${value} Gt/year`,
                        name
                      ]}
                      labelFormatter={(label) => `Year: ${label}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="emissions"
                      data={globalCO2Data.filter(d => d.type === "actual")}
                      stroke="#ef4444"
                      strokeWidth={3}
                      name="Actual"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="emissions"
                      data={[
                        { year: 2025, emissions: 39 },
                        { year: 2030, emissions: 42 },
                        { year: 2035, emissions: 45 },
                        { year: 2045, emissions: 52 }
                      ]}
                      stroke="#f97316"
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      name="Projected"
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 bg-red-500"></div>
                  <span className="text-muted-foreground">Actual Data</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 bg-orange-500 border-dashed border-t-2 border-orange-500"></div>
                  <span className="text-muted-foreground">Projected Data</span>
                </div>
              </div>
            </Card>

            {/* Chart 2: Data Center Electricity */}
            <Card className="p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-2xl font-semibold text-foreground mb-2" data-testid="heading-chart-datacenter">
                  2. Data Center Electricity Consumption (With Projections)
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-chart-datacenter-desc">
                  Data centers have become one of the fastest-growing sources of electricity
                  consumption. As cloud computing expanded, electricity usage rose from 70 TWh to over
                  330 TWh. Modern AI systems, including large-scale transformers, require enormous
                  computing power for search, streaming, storage, and machine learning operations. <span className="font-semibold text-orange-600">Projections estimate consumption could reach 420 TWh by 2029, 550 TWh by 2034, and 850 TWh by 2044 with the exponential growth of AI and cloud services.</span>
                </p>
              </div>
              <div className="h-80 w-full" data-testid="chart-datacenter">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" type="number" domain={[2000, 2044]} />
                    <YAxis label={{ value: "Electricity (TWh)", angle: -90, position: "insideLeft" }} />
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        `${value} TWh`,
                        name
                      ]}
                      labelFormatter={(label) => `Year: ${label}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="consumption"
                      data={dataCenterData.filter(d => d.type === "actual")}
                      stroke="#3b82f6"
                      strokeWidth={3}
                      name="Actual"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="consumption"
                      data={[
                        { year: 2024, consumption: 330 },
                        { year: 2029, consumption: 420 },
                        { year: 2034, consumption: 550 },
                        { year: 2044, consumption: 850 }
                      ]}
                      stroke="#f97316"
                      strokeWidth={3}
                      strokeDasharray="5 5"
                      name="Projected"
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 bg-blue-500"></div>
                  <span className="text-muted-foreground">Actual Data</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 bg-orange-500 border-dashed border-t-2 border-orange-500"></div>
                  <span className="text-muted-foreground">Projected Data</span>
                </div>
              </div>
            </Card>

            {/* Chart 3: Industrial Emissions */}
            <Card className="p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-2xl font-semibold text-foreground mb-2" data-testid="heading-chart-industrial">
                  3. Industrial CO2 Emissions by Sector (With Projections)
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-chart-industrial-desc">
                  When comparing emissions across industrial sectors, the ICT sector accounts for
                  roughly 800 megatons of CO2, similar to aviation and shipping. Heavy industries such
                  as steel, cement, and agriculture produce far higher emissions. <span className="font-semibold text-orange-600">Projections show ICT sector emissions could nearly quadruple to 3,500 megatons by 2045, while transportation emissions are expected to decrease with electrification.</span> This highlights the
                  need for renewable energy, clean industrial processes, and sustainable urban planning.
                </p>
              </div>
              <div className="h-[500px] w-full" data-testid="chart-industrial">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={industrialEmissionsData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" label={{ value: "CO2 Emissions (Megatons)", position: "bottom" }} />
                    <YAxis dataKey="sector" type="category" width={150} />
                    <Tooltip 
                      formatter={(value: number) => `${value.toLocaleString()} Mt`}
                    />
                    <Legend />
                    <Bar dataKey="current" fill="#16a34a" name="Current (2025)" />
                    <Bar dataKey="in5years" fill="#86efac" name="In 5 Years (2030)" />
                    <Bar dataKey="in10years" fill="#fbbf24" name="In 10 Years (2035)" />
                    <Bar dataKey="in20years" fill="#fb923c" name="In 20 Years (2045)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-600 rounded"></div>
                  <span className="text-muted-foreground">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-300 rounded"></div>
                  <span className="text-muted-foreground">+5 Years</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                  <span className="text-muted-foreground">+10 Years</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-orange-400 rounded"></div>
                  <span className="text-muted-foreground">+20 Years</span>
                </div>
              </div>
            </Card>

            {/* Conclusion */}
            <Card className="p-6 md:p-8 space-y-4 bg-orange-50/40 dark:bg-orange-950/20">
              <h3 className="text-2xl font-semibold text-foreground" data-testid="heading-conclusion">
                Conclusion
              </h3>
              <p className="text-foreground/90 leading-relaxed" data-testid="text-conclusion-1">
                The combined evidence across all graphs underscores the environmental impact of
                technology and industry. While digital innovation accelerates productivity and
                connectivity, it also expands global energy consumption and resource extraction.
              </p>
              <p className="text-foreground/90 leading-relaxed" data-testid="text-conclusion-2">
                Long-term sustainability requires renewable energy expansion, electrified
                transportation, carbon-aware computing, and major investments in energy efficiency.
                Policymakers must collaborate with engineers, corporations, and research institutions
                to build resilient, low-carbon infrastructure.
              </p>
              <p className="text-foreground/90 leading-relaxed" data-testid="text-conclusion-3">
                Climate shifts influence long-term agricultural productivity, the stability of global
                supply chains, and the reliability of water resources. These hidden but powerful
                secondary impacts explain why international organizations emphasize not only the
                reduction of CO2 emissions but also the strengthening of resilience and adaptive
                capacity across global infrastructure.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

### Nest JS
1. Why do we even need NestJS if Node.js already exists?
Node.js: it’s just a runtime (Chrome’s V8 engine) + APIs to run JS outside the browser.
It’s low level: you get http.createServer or frameworks like Express.
You end up writing a lot of glue code → routers, validation, guards, database integration, error handling, etc.
In small apps it’s fine, but in large enterprise apps, the code becomes spaghetti really fast.

NestJS:
Built on top of Express (or optionally Fastify).
Provides structure out of the box → modules, controllers, services, providers.
Gives you dependency injection (DI) like Angular/Java/Spring → makes testing and scaling clean.
Has first-class integrations for Auth, WebSockets, GraphQL, CQRS, microservices, event-driven apps.

👉 TL;DR: NestJS = Express++ with opinionated architecture, scalability, and productivity tools.

2. How is NestJS different from plain Node.js (Express)?

| Feature               | Node.js (Express)       | NestJS 🚀                                |
| --------------------- | ----------------------- | ---------------------------------------- |
| Routing               | `app.get('/users', fn)` | `@Controller('users') @Get()`            |
| Organization          | Free-form, dev decides  | Modules, Controllers, Services           |
| Dependency Injection  | Manual imports          | Built-in DI container                    |
| TypeScript Support    | Manual setup            | First-class TS support                   |
| Testing               | Manual mocks            | Built-in test utilities                  |
| Microservices Support | Manual setup            | Out-of-the-box (Kafka, NATS, gRPC, etc.) |
| Opinionated?          | Nope, Wild West 🐴      | Yes, enforced structure                  |

1. Starting Point: main.ts

            async function bootstrap() {
            const app = await NestFactory.create(AppModule);
            await app.listen(3000);
            }
            bootstrap();


NestFactory bootstraps the application. Starts the DI container, loads the root module (AppModule).

2. AppModule

            @Module({
            imports: [UsersModule, AuthModule, MongooseModule.forRoot(...)]
            })
            export class AppModule {}
Root module tells NestJS what features (modules) exist. Modules are basically containers for related code (controller, service, schema).

3. Modules (e.g. UsersModule)

            @Module({
            imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
            controllers: [UsersController],
            providers: [UsersService],
            })
            export class UsersModule {}
Registers the controller and service. Makes them injectable across the app.

4. Controllers (entrypoint of HTTP requests)

            @Controller('users')
            export class UsersController {
            constructor(private readonly usersService: UsersService) {}

            @Get()
            findAll() {
                return this.usersService.findAll();
            }
            }
Listens to incoming requests (GET /users). Delegates work to the service.

5. Services (business logic)

            @Injectable()
            export class UsersService {
            findAll() {
                return [{ id: 1, name: 'John' }];
            }
            }
Handles DB queries, business rules, etc. Controllers should stay “thin”, services stay “fat”.

>> The execution flow (request → response)

👉 Example: GET /users
Request comes in → Express/Fastify (under Nest).
NestJS routes it → finds UsersController with @Get().
Controller calls UsersService.
Service does work (maybe DB call).
Response bubbles back → JSON to client.

Controllers are responsible to handle routes and their respective functions to be performed, while the functions are to be performed through service only. 
# What happens when you import modules in AppModule?
That just means AppModule is aware of those modules. But it does NOT magically make their services globally available to each other. AppModule is more like a root registry of what modules exist.

> Using one service inside another module
Let’s say:
You have UsersModule (with UsersService) || You have BooksModule (with BooksService)
And you want to use UsersService inside BooksService.

👉 What you need to do is:
Step 1: Export the service from UsersModule

            @Module({
            providers: [UsersService],
            controllers: [UsersController],
            exports: [UsersService], // 👈 make it available outside
            })
            export class UsersModule {}

Step 2: Import UsersModule in BooksModule

            @Module({
            imports: [UsersModule],  // 👈 now BooksModule can use UsersService
            providers: [BooksService],
            controllers: [BooksController],
            })
            export class BooksModule {}

Step 3: Inject it in the service
            @Injectable()
            export class BooksService {
            constructor(private readonly usersService: UsersService) {}

            someFn() {
                return this.usersService.findAll();
            }
            }


# So why isn’t AppModule enough?
Think of modules as self-contained boxes.
If you just dump them all into AppModule, they don’t automatically see inside each other’s boxes.
exports is like saying: “I’m willing to share this service.” imports is like saying: “I want to use that module’s exports.”
AppModule just aggregates modules but doesn’t handle the sharing rules.

Pro tip ⚡
If you really want a service to be available everywhere without importing, you can make a Global Module:
            @Global()
            @Module({
            providers: [UsersService],
            exports: [UsersService],
            })
            export class UsersModule {}


# Resource Structure
> ng g resource book

1. book.module.ts 🏗️
The container.
Every feature in Nest lives in its own module. The module wires up controllers, providers (services), and exports stuff if needed.

            @Module({
            controllers: [BookController],
            providers: [BookService],
            })
            export class BookModule {}

👉 Think of this as the index or manifest of the feature.
If you don’t import/export here, the rest of the app won’t know the feature exists.

2. book.controller.ts 🎮
Handles incoming HTTP requests and delegates work to the service. It’s the traffic cop → decides which endpoint triggers which service method.

            @Controller('books')
            export class BookController {
            constructor(private readonly bookService: BookService) {}

            @Post()
            create(@Body() createBookDto: CreateBookDto) {
                return this.bookService.create(createBookDto);
            }

            @Get()
            findAll() {
                return this.bookService.findAll();
            }
            }

👉 Rule of thumb: Controller = thin, Service = fat.
Don’t put business logic in controllers — they’re just entry points.

3. book.service.ts 🧠
This is where your business logic goes.
The controller passes requests here, and the service talks to the database or other providers.

            @Injectable()
            export class BookService {
            create(createBookDto: CreateBookDto) {
                // handle DB insert logic
                return 'Book created!';
            }

            findAll() {
                return 'All books!';
            }
            }

👉 Think of Service as the real worker — Controller is just the receptionist.

4. dto/create-book.dto.ts & dto/update-book.dto.ts 📦
DTO = Data Transfer Object.
These define the shape of data expected when someone sends a request.
They also work with validation pipes (class-validator, class-transformer).

            // create-book.dto.ts
            export class CreateBookDto {
            @IsString()
            title: string;

            @IsString()
            author: string;
            }

👉 These make sure you don’t get garbage data in your services.
It’s basically a contract that says: “When someone sends me data (like in a request body), it must look like THIS.”
Think of it like a form template:
If the client doesn’t fill it correctly → ❌ reject. If it’s filled right → ✅ pass it to your service safely.


5. entities/book.entity.ts 🗂️
Represents how the object looks inside your app. If you’re using TypeORM, this is the actual DB entity.
If you’re using Mongoose, this might be replaced with a schema.

Example (TypeORM style):

            @Entity()
            export class Book {
            @PrimaryGeneratedColumn()
            id: number;

            @Column()
            title: string;
            }

👉 Entity = the persistent version of your model.


6. Test files 🧪 (book.service.spec.ts, book.controller.spec.ts)
These are auto-generated unit test skeletons using Jest.
Mostly boilerplate, but they’re a good starting point to test your services and controllers.

So in summary:

Module = the feature’s manifest.
Controller = HTTP traffic cop.
Service = brain/business logic.
DTOs = guards at the door (validate incoming data).
Entity/Schema = how your model lives in the DB.
Spec files = testing playground.

# Entity vs Schema
If you choose TypeORM → Nest gives you an entities folder with *.entity.ts.
(Entities map directly to SQL tables.)

If you choose Mongoose → Nest gives you a schemas folder with *.schema.ts.
(Schemas define MongoDB collections & how documents are structured.)

Both serve the same conceptual role: they define how your data lives in the database.
The only difference is:

| Approach             | File             | What it defines                                                  |
| -------------------- | ---------------- | ---------------------------------------------------------------- |
| **TypeORM** (SQL)    | `book.entity.ts` | Defines SQL table (columns, relations, PK, etc.)                 |
| **Mongoose** (NoSQL) | `book.schema.ts` | Defines MongoDB collection schema (fields, refs, defaults, etc.) |

👉 So in short: Entity = Schema, just database flavor dependent.

# 🛠️ What is a Pipe?
In NestJS, a Pipe is just a class that:

Transforms input data
(e.g. "123" → 123)

Validates input data
(e.g. throw BadRequestException if invalid)

So pipes literally sit between the request and your controller, cleaning or rejecting data before it touches your logic.

🔄 Lifecycle (where pipes run)
Request → Middleware → Guards → Pipes → Interceptors → Controller → Service
So by the time your controller method runs, pipes have already made sure your data is 💯.

🧪 Built-in Pipes
1. ValidationPipe
            @Post()
            create(@Body(new ValidationPipe()) dto: CreateUserDto) {
            return this.usersService.create(dto);
            }

2. ParseIntPipe
            @Get(':id')
            findOne(@Param('id', ParseIntPipe) id: number) {
            return this.service.findOne(id);
            }

If id = "abc", 💥 throws 400 Bad Request. If id = "42", it becomes 42 (number).

3. DefaultValuePipe
            @Get()
            findAll(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number) {
            return this.service.findAll(limit);
            }
→ If no limit is provided, it defaults to 10.

🎨 Custom Pipes

            import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

            @Injectable()
            export class UppercasePipe implements PipeTransform {
            transform(value: any) {
                if (typeof value !== 'string') {
                throw new BadRequestException('Expected a string');
                }
                return value.toUpperCase();
            }
            }

Usage:
            @Get(':name')
            hello(@Param('name', UppercasePipe) name: string) {
            return `Hello ${name}`;
            }

👉 /hello/raghav → Hello RAGHAV


# To Apply Validation Pipe Globally
            (main.ts) File

            app.useGlobalPipe(new ValidationPipe({
                whitelist:true, // strips properties that don't have decorators
                forbidNonWhitelisted:true,
                transform:true, // automatically transforms data
                disableErrorMessages:false 
            }))

# Apply on the controller directly
> Works the same way as above but for a particular route
@Post
@HttpCode(Httpstatus.NOT_REQUIRED)
@UsePipes(new ValidationPipe({
    whitelist:true, // strips properties that don't have decorators
    forbidNonWhitelisted:true,
}))
create(){
    .....
}


# 🛠️ What is Middleware in NestJS?
Middleware is just a function that runs before the request hits your route handlers (controllers).

Think of it as the “lobby security guard” — it can:
log stuff
modify the request/response
check authentication
call next() to let the request proceed
OR stop the request completely

If you’ve used Express, NestJS middleware is literally the same concept (since under the hood, Nest is built on Express/Fastify).

🔄 Lifecycle
Request → Middleware → Guards → Pipes → Interceptors → Controller → Service

So middleware is the first checkpoint after a request comes in.

Functional middleware:
            import { Request, Response, NextFunction } from 'express';

            export function logger(req: Request, res: Response, next: NextFunction) {
            console.log(`[${req.method}] ${req.url}`);
            next(); // pass control
            }

Class-based middleware:
            import { Injectable, NestMiddleware } from '@nestjs/common';
            import { Request, Response, NextFunction } from 'express';

            @Injectable()
            export class LoggerMiddleware implements NestMiddleware {
            use(req: Request, res: Response, next: NextFunction) {
                console.log(`[${req.method}] ${req.url}`);
                next();
            }
            }

🔌 Applying Middleware

> Global (applies everywhere)
In main.ts:

import { logger } from './common/middleware/logger.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(logger); // applies to all routes
  await app.listen(3000);
}


> Scoped to a Module
In app.module.ts (or any feature module):

            import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
            import { LoggerMiddleware } from './common/middleware/logger.middleware';
            import { BooksController } from './books/books.controller';

            @Module({
            controllers: [BooksController],
            })
            export class BooksModule implements NestModule {
            configure(consumer: MiddlewareConsumer) {
                consumer
                .apply(LoggerMiddleware)
                .forRoutes(BooksController); // applies only to Books routes
            }
            }

You can target:
specific controllers
specific paths (forRoutes('books'))
HTTP methods (forRoutes({ path: 'books', method: RequestMethod.POST }))


# 🛡️ What are Guards in NestJS?
Guards are classes that implement CanActivate and decide if a request is allowed to continue to the route handler (controller).
So while middleware is more general-purpose, guards are about AUTHORIZATION & ACCESS CONTROL.

They’re like the bouncer outside a club:
1. Middleware = checks your outfit & logs your entry
2. Guard = checks if your name’s on the guest list

Example: 
            import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

            @Injectable()
            export class AuthGuard implements CanActivate {
            canActivate(context: ExecutionContext): boolean {
                const request = context.switchToHttp().getRequest();
                return request.headers['authorization'] === 'secret123'; // allow only if correct header
            }
            }

UseCase:
            import { UseGuards, Controller, Get } from '@nestjs/common';
            import { AuthGuard } from './auth.guard';

            @Controller('books')
            export class BooksController {
            @Get()
            @UseGuards(AuthGuard)
            findAll() {
                return ['Book 1', 'Book 2'];
            }
            }

Now only requests with Authorization: secret123 header pass through.

💡 Middleware vs Guards

| Feature        | Middleware                          | Guard                                          |
| -------------- | ----------------------------------- | ---------------------------------------------- |
| Runs before    | Guards                              | Pipes/Controllers                              |
| Express-style? | ✅ Yes                               | ❌ Nest-specific                                |
| Purpose        | Logging, request mods, global stuff | Authorization, access control                  |
| Return type    | `next()`                            | `true/false` (or Promise/Observable)           |
| Scope          | Global or per-module                | Per-route, per-controller, global              |
| Request access | Full `req/res` (Express/HTTP)       | Request wrapped inside Nest `ExecutionContext` |

# Env Related 
> npm i @nestjs/config

(.env) File:
APP_NAME=Test_NEST_JS

> In (App.module.ts) : Import the ConfigModule
            imports:[
                ConfigModule.forRoot({
                    isGlobal:true     // makes congif file globally accessible
                }),
                ... other Modules
            ]

> Accessing in Service
(App.service.ts)
export class AppService{
    constructor(private configService: ConfigService){ } // injecting config service

    getMethod(){
        const app = this.configService.get('APP_NAME')
        return app // will display Test_NEST_JS
    }
}

# POST method with status code pre-informed

@POST
@HTTPCode(HttpStatus.CREATED)  // lot of status code are provided by Default with the status code
create(@Body createData){
    return this.postService.create(createData)
}

# Interceptors
Think of them as NestJS middleware on steroids, but they wrap around your route handler execution.
They can:
Run before the controller (like middleware)
Run after the controller (like response mappers)
Modify both request and response
Even completely override the controller logic


Lifecycle:
Request → Middleware → Guards → Interceptors (before) → Controller → Service → Interceptors (after) → Response

            import {
            Injectable,
            NestInterceptor,
            ExecutionContext,
            CallHandler,
            } from '@nestjs/common';
            import { Observable, tap } from 'rxjs';

            @Injectable()
            export class LoggingInterceptor implements NestInterceptor {
            intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
                console.log('Before handler...');
                const now = Date.now();
                return next.handle().pipe(
                tap(() => console.log(`After handler... ${Date.now() - now}ms`)),
                );
            }
            }

> Apply
            import { UseInterceptors, Controller, Get } from '@nestjs/common';
            import { LoggingInterceptor } from './logging.interceptor';

            @Controller('books')
            export class BooksController {
            @Get()
            @UseInterceptors(LoggingInterceptor)
            findAll() {
                return ['Book 1', 'Book 2'];
            }
            }

Use Cases:
Logging & performance monitoring, Transforming responses (e.g. remove sensitive fields), Error handling (wrap exceptions into a standard format), Caching responses, Timeout handling

> MiddleWare vs Interceptor

| Feature                       | Middleware                                                      | Interceptor
| **Scope**                     | Runs at the raw **Express/Fastify** level (framework-agnostic)  | Pure **NestJS layer**, wraps **controller execution**
| **When it runs**              | Before guards, pipes, controllers, interceptors (early bird 🐦) | Both before **and** after controller (surrounds handler)
| **Access**                    | Has access to raw `req`, `res`, `next` (like Express)           | Works with `ExecutionContext` & `CallHandler` (Nest abstraction)
| **Use cases**                 | Logging requests, parsing body, CORS, session handling          | Logging exec time, mapping/modifying responses, caching, error wrapping |
| **Can modify response?**      | Yes, but you have to manually mess with `res.send()`            | Yes, but cleanly by transforming the returned observable
| **Tied to controller logic?** | Nope, they don’t care about controllers                         | Yes, they can directly influence handler input/output

🧠 Mental Model

Middleware = “Security at the gate” 🛂 → deals with every request at a low level, doesn’t know about your Nest controllers.
example: log every incoming request (req.method, req.url).
Interceptor = “CCTV inside the room” 🎥 → watches your controller in action, can pause/modify what goes in or out.
example: log how long this specific controller method took, and strip sensitive data from its response.


# What is Entity?
An Entity = a real-world object you want to model in your system.
Example: User, Book, Order, Invoice
Each entity usually becomes a table (SQL world) or collection (Mongo world).
Each row/document = an instance of that entity.

> Entity in NestJS + TypeORM
When you use TypeORM, you define Entities with decorators. They map to SQL database tables.

import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

            @Entity()
            export class User {
            @PrimaryGeneratedColumn()
            id: number;

            @Column()
            email: string;

            @Column()
            password: string;
            }
➡️ Here:
User entity = maps to a users table. Each property = column in DB. The entity is also a class you can use in services/repositories.

> Entity in Mongoose (MongoDB)
In Mongo world, we don’t usually say "Entity". Instead, we say Schema + Model.

            @Schema({ timestamps: true })
            export class Book {
            @Prop({ required: true })
            title: string;

            @Prop({ required: true })
            author: string;
            }
➡️ This is basically the same thing as an Entity in SQL.
Book class = describes the structure. BookSchema = blueprint for documents. A Mongo document = one row/record of this entity.










### Working and Folder Structure of Our Nest JS App

When you create a NestJS project (nest new my-app), it generates a standard opinionated folder structure. Then, when you add a resource (via nest g resource <name>), NestJS follows its convention and scaffolds files for you.

1. 📂 Default NestJS Project Structure

my-app/
├── src/
│   ├── app.controller.ts        # Example controller (handles HTTP requests)
│   ├── app.controller.spec.ts   # Unit test for the controller
│   ├── app.module.ts            # Root application module
│   ├── app.service.ts           # Example service (business logic provider)
│   ├── main.ts                  # Entry point (bootstrap)
│   └── <resources>/             # Your generated modules/resources go here
├── test/                        # E2E test setup
├── node_modules/                
├── package.json                 
├── tsconfig.json                
└── nest-cli.json

2. 📦 Resource Generation (nest g resource books)
> nest g resource books

>Note: NestJS asks what kind of resource you want (REST API, GraphQL, Microservice, WebSockets).
If you choose REST API, it creates:

src/books/
├── books.controller.ts      # Handles HTTP routes (/books, GET, POST, etc.)
├── books.controller.spec.ts # Tests for controller
├── books.module.ts          # Module wrapper for the resource
├── books.service.ts         # Business logic (DB calls, data ops)
├── books.service.spec.ts    # Tests for service
└── dto/                     # Data Transfer Objects (request/response validation)
    ├── create-book.dto.ts
    └── update-book.dto.ts

3. 🔎 Explanation of Each File
(books.module.ts)
The "glue". Registers the controller and service inside a module. Every feature in NestJS lives inside a module.
            @Module({
            controllers: [BooksController],
            providers: [BooksService],
            })
            export class BooksModule {}

(books.controller.ts)
Deals with HTTP layer (routes, params, queries, request body).Uses decorators like @Get(), @Post().

            @Controller('books')
            export class BooksController {
            constructor(private readonly booksService: BooksService) {}

            @Post()
            create(@Body() createBookDto: CreateBookDto) {
                return this.booksService.create(createBookDto);
            }

            @Get()
            findAll() {
                return this.booksService.findAll();
            }
        }

(books.service.ts)
Handles business logic. Typically interacts with repositories/DB.

            @Injectable()
            export class BooksService {
            private books = [];

            create(book: any) {
                this.books.push(book);
                return book;
            }

            findAll() {
                return this.books;
            }
            }

DTOs (dto/)
DTO = Data Transfer Object. Define how requests/responses should look. Often combined with class-validator for validation.
            export class CreateBookDto {
            @IsString()
            title: string;

            @IsNotEmpty()
            @IsString()
            author: string;
            }

4. 🧩 How Everything Connects
> Request → Controller
    Request comes into /books. Controller maps it (@Get(), @Post() …).

> Controller → Service
    Controller doesn’t do business logic. It calls the service.
    
> Service → Data Layer
    Service may store data in memory or call a DB repository.

> Response → Back to Controller → Client

✅ So every resource is self-contained:
Module = container | Controller = HTTP interface | Service = logic | DTOs = request/response shapes




### 🛠 Multiple Resources in NestJS
Say you generate two resources:
> nest g resource books
> nest g resource users

Now your project structure looks like:

src/
├── app.controller.ts
├── app.module.ts         # Root module
├── app.service.ts
├── main.ts
├── books/
│   ├── books.controller.ts
│   ├── books.service.ts
│   ├── books.module.ts
│   └── dto/
└── users/
    ├── users.controller.ts
    ├── users.service.ts
    ├── users.module.ts
    └── dto/

> How They Connect in app.module.ts
The root module (AppModule) is where you "plug in" all feature modules.

            // app.module.ts
            import { Module } from '@nestjs/common';
            import { BooksModule } from './books/books.module';
            import { UsersModule } from './users/users.module';

            @Module({
            imports: [BooksModule, UsersModule],   // <---- register your modules here
            controllers: [],                       // app-level controllers (rarely used)
            providers: [],                         // app-level services
            })
            export class AppModule {}

Now NestJS knows about both Books and Users resources.

🔗 Flow Example
Request comes in:
    GET /books → handled by BooksController (inside BooksModule)
    POST /users → handled by UsersController (inside UsersModule)
NestJS automatically routes to the right controller/service based on module registration.
Each module is self-contained but can also share providers (services) if you export them.


### For GraphQL Layout
folder structure changes slightly when you pick GraphQL in NestJS instead of REST.

> nest g resource books

👉 and choose GraphQL (code first) instead of REST, Nest generates:
            src/
            ├── books/
            │   ├── books.module.ts
            │   ├── books.resolver.ts      # 👈 replaces controller
            │   ├── books.service.ts
            │   ├── dto/
            │   │   ├── create-book.input.ts
            │   │   ├── update-book.input.ts
            │   └── entities/
            │       └── book.entity.ts     # GraphQL object type


🚀 Differences vs REST
1. Resolver replaces Controller
In REST: you map HTTP routes → controller methods. 
In GraphQL: you map GraphQL queries/mutations → resolver methods.

            // books.resolver.ts
            import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
            import { BooksService } from './books.service';
            import { Book } from './entities/book.entity';
            import { CreateBookInput } from './dto/create-book.input';

            @Resolver(() => Book)
            export class BooksResolver {
            constructor(private readonly booksService: BooksService) {}

            @Query(() => [Book], { name: 'books' })
            findAll() {
                return this.booksService.findAll();
            }

            @Mutation(() => Book)
            createBook(@Args('createBookInput') input: CreateBookInput) {
                return this.booksService.create(input);
            }
            }

2. DTOs are GraphQL Inputs
Instead of plain DTOs (Data Transfer Objects), you define @InputType() classes.

            // dto/create-book.input.ts
            import { InputType, Field } from '@nestjs/graphql';

            @InputType()
            export class CreateBookInput {
            @Field()
            title: string;

            @Field()
            author: string;
            }

3. Entities are GraphQL Object Types
You annotate models with @ObjectType() so they become GraphQL schema types.

            // entities/book.entity.ts
            import { ObjectType, Field, ID } from '@nestjs/graphql';

            @ObjectType()
            export class Book {
            @Field(() => ID)
            id: number;

            @Field()
            title: string;

            @Field()
            author: string;
            }

4. Module wiring
Same as REST — books.module.ts imports service + resolver:
                
            @Module({
            providers: [BooksResolver, BooksService],
            })
            export class BooksModule {}

📌 Big Picture Flow (GraphQL)
Client sends a query/mutation (e.g., query { books { title author } })
Nest routes it to the resolver instead of a controller.
Resolver calls service for logic.
Service talks to DB/repo.
Response gets serialized back into the GraphQL schema.


